import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { checkRateLimit } from "@/lib/rate-limit";
import { getAiConfig } from "@/lib/env";
import {
  createAiConversation,
  logAiUsage,
  saveAiMessage,
} from "@/lib/data/repository";
import {
  buildSystemPrompt,
  executeAiTool,
  GROK_TOOL_DEFINITIONS,
} from "@/lib/ai/tools";
import {
  checkDbAssistantGuardrail,
  runStrictDbAnalyst,
  type DbAnalystResult,
} from "@/lib/ai/db-analyst";
import type { ProposedAction } from "@/types/database";

const chatSchema = z.object({
  message: z.string().trim().min(2, "Enter a message").max(2000),
  conversationId: z.string().nullable().optional(),
});

function sseEncode(obj: unknown): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(obj)}\n\n`);
}

async function streamAnalystResult(
  controller: ReadableStreamDefaultController<Uint8Array>,
  opts: {
    result: DbAnalystResult;
    conversationId: string;
    userId: string;
    userMessage: string;
    modelLabel: string;
  }
) {
  const { result, conversationId, userId, userMessage, modelLabel } = opts;
  for (const t of result.toolsUsed) {
    controller.enqueue(sseEncode({ type: "tool", tool: t }));
  }

  const chunks = result.text.match(/.{1,36}(\s|$)|\S+/g) || [result.text];
  for (const piece of chunks) {
    controller.enqueue(sseEncode({ type: "token", text: piece }));
    await new Promise((r) => setTimeout(r, 6));
  }

  controller.enqueue(
    sseEncode({
      type: "structured",
      structured: result.structured,
      proposedAction: result.proposedAction,
    })
  );

  await saveAiMessage({
    conversation_id: conversationId,
    role: "assistant",
    content: result.text,
    tool_calls: result.toolsUsed,
    proposed_action: result.proposedAction,
    tokens_used: Math.ceil(result.text.length / 4),
  });
  await logAiUsage({
    user_id: userId,
    model: modelLabel,
    prompt_tokens: Math.ceil(userMessage.length / 4),
    completion_tokens: Math.ceil(result.text.length / 4),
    tools_used: result.toolsUsed.map((t) => t.name),
  });

  controller.enqueue(sseEncode("[DONE]"));
  controller.close();
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  // Per-user rate limit: 25 AI prompts per 10 minutes
  const limit = checkRateLimit(`ai-chat:${guard.session.userId}`, 25, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `AI assistant rate limit reached. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const ai = getAiConfig();
  const conversationModel = ai.configured ? ai.model : "db-analyst";
  let conversationId = parsed.data.conversationId || null;
  let createdConv = null;

  if (!conversationId) {
    createdConv = await createAiConversation(
      guard.session.userId,
      parsed.data.message.slice(0, 72),
      conversationModel
    );
    conversationId = createdConv.id;
  }

  await saveAiMessage({
    conversation_id: conversationId,
    role: "user",
    content: parsed.data.message,
  });

  const stream = new ReadableStream({
    async start(controller) {
      try {
        if (createdConv) {
          controller.enqueue(sseEncode({ type: "meta", conversation: createdConv }));
        }

        // 1. Strict DB-only & secret-protection guardrail BEFORE any external LLM call (0 wasted tokens)
        const gate = await checkDbAssistantGuardrail(parsed.data.message);
        if (gate.blocked) {
          await streamAnalystResult(controller, {
            result: gate.blocked,
            conversationId: conversationId!,
            userId: guard.session.userId,
            userMessage: parsed.data.message,
            modelLabel: "db-guardrail (blocked)",
          });
          return;
        }

        // 2. Optional OpenAI-compatible LLM (xAI Grok / Groq / Google Gemini / OpenRouter) grounded in read-only DB tools
        if (ai.configured) {
          try {
            const client = new OpenAI({
              apiKey: ai.apiKey,
              baseURL: ai.baseURL,
            });

            const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
              {
                role: "system",
                content: buildSystemPrompt(guard.session.profile.full_name, guard.session.email),
              },
              { role: "user", content: parsed.data.message },
            ];

            const toolsCalled: Array<{ name: string; args: Record<string, unknown> }> = [];
            let proposedAction: ProposedAction | null = null;
            let promptTokens = 0;
            let completionTokens = 0;

            // Up to 4 read-only tool-calling rounds
            for (let round = 0; round < 4; round++) {
              const resp = await client.chat.completions.create({
                model: ai.model,
                messages,
                tools: GROK_TOOL_DEFINITIONS,
                tool_choice: "auto",
                temperature: 0.1,
              });

              promptTokens += resp.usage?.prompt_tokens || 0;
              completionTokens += resp.usage?.completion_tokens || 0;
              const choice = resp.choices[0]?.message;
              if (!choice) break;

              if (!choice.tool_calls || choice.tool_calls.length === 0) {
                const fullText = choice.content || "";
                for (let i = 0; i < fullText.length; i += 24) {
                  controller.enqueue(
                    sseEncode({ type: "token", text: fullText.slice(i, i + 24) })
                  );
                }
                if (proposedAction) {
                  controller.enqueue(
                    sseEncode({ type: "structured", structured: {}, proposedAction })
                  );
                }
                await saveAiMessage({
                  conversation_id: conversationId!,
                  role: "assistant",
                  content: fullText,
                  tool_calls: toolsCalled,
                  proposed_action: proposedAction,
                  tokens_used: promptTokens + completionTokens,
                });
                await logAiUsage({
                  user_id: guard.session.userId,
                  model: ai.model,
                  prompt_tokens: promptTokens,
                  completion_tokens: completionTokens,
                  tools_used: toolsCalled.map((t) => t.name),
                });
                controller.enqueue(sseEncode("[DONE]"));
                controller.close();
                return;
              }

              messages.push(choice);
              for (const tc of choice.tool_calls) {
                const fnArgs = JSON.parse(tc.function.arguments || "{}") as Record<string, unknown>;
                toolsCalled.push({ name: tc.function.name, args: fnArgs });
                controller.enqueue(
                  sseEncode({ type: "tool", tool: { name: tc.function.name, args: fnArgs } })
                );
                const toolResult = await executeAiTool(tc.function.name, fnArgs);
                if (toolResult.proposedAction) proposedAction = toolResult.proposedAction;
                messages.push({
                  role: "tool",
                  tool_call_id: tc.id,
                  content: JSON.stringify(toolResult),
                });
              }
            }
          } catch (llmErr) {
            // Fall back cleanly to built-in DB analyst if external API key has no credits, hits rate limits, or fails
            const fallback = await runStrictDbAnalyst(parsed.data.message);
            const reason = llmErr instanceof Error ? llmErr.message : "provider unavailable";
            fallback.text = `${fallback.text}\n\n*Note: External LLM (${ai.providerLabel}) was unavailable (${reason.slice(0, 120)}); answered using the built-in DB Analyst.*`;
            await streamAnalystResult(controller, {
              result: fallback,
              conversationId: conversationId!,
              userId: guard.session.userId,
              userMessage: parsed.data.message,
              modelLabel: "db-analyst (fallback)",
            });
            return;
          }
        }

        // 3. Built-in strictly DB-only analyst (zero API key required)
        const result = await runStrictDbAnalyst(parsed.data.message);
        await streamAnalystResult(controller, {
          result,
          conversationId: conversationId!,
          userId: guard.session.userId,
          userMessage: parsed.data.message,
          modelLabel: "db-analyst (local-sql)",
        });
      } catch (err) {
        controller.enqueue(
          sseEncode({
            type: "token",
            text: `Error: ${err instanceof Error ? err.message : "Assistant failed."}`,
          })
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
