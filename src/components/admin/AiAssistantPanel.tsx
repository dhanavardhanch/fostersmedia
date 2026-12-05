"use client";

import * as React from "react";
import Link from "next/link";
import {
  Send,
  Bot,
  CheckCircle2,
  Database,
  ArrowUpRight,
  Loader2,
  Plus,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn, formatINR } from "@/lib/utils";
import type { AiConversation, AiMessage, ProposedAction } from "@/types/database";

interface StructuredPayload {
  tables?: Array<{
    title: string;
    columns: string[];
    rows: Array<Record<string, string | number>>;
  }>;
  chart?: {
    title: string;
    xKey: string;
    yKey: string;
    data: Array<Record<string, string | number>>;
  };
  links?: Array<{ label: string; href: string }>;
}

const SUGGESTED_PROMPTS = [
  "Show live database table counts",
  "How much have we paid out this month and what is pending?",
  "Flag over-budget campaigns and overdue visits",
  "Compare Meera Deshmukh and Kabir Malhotra",
  "List inbound brand leads and creator applications",
  "Suggest Mumbai or Bengaluru coffee influencers",
];

function renderRichLines(text: string) {
  return text.split("\n").map((line, li) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    return (
      <div key={li} className={line.trim() === "" ? "h-2" : "leading-relaxed"}>
        {tokens.map((tok, ti) => {
          if (tok.startsWith("**") && tok.endsWith("**")) {
            return (
              <strong key={ti} className="font-semibold text-[#0E0C0B]">
                {tok.slice(2, -2)}
              </strong>
            );
          }
          if (tok.startsWith("`") && tok.endsWith("`")) {
            return (
              <code
                key={ti}
                className="font-mono text-[11px] bg-[#EFE9DF] px-1 py-0.5 rounded-[2px] text-[#3B2418]"
              >
                {tok.slice(1, -1)}
              </code>
            );
          }
          if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
            return (
              <em key={ti} className="text-[#6B5F55]">
                {tok.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={ti}>{tok}</React.Fragment>;
        })}
      </div>
    );
  });
}

export function AiAssistantPanel({
  compact = false,
  initialConversations = [],
}: {
  compact?: boolean;
  initialConversations?: AiConversation[];
}) {
  const [conversations, setConversations] =
    React.useState<AiConversation[]>(initialConversations);
  const [activeConvId, setActiveConvId] = React.useState<string | null>(
    initialConversations[0]?.id || null
  );
  const [messages, setMessages] = React.useState<
    Array<AiMessage & { structured?: StructuredPayload }>
  >([]);
  const [input, setInput] = React.useState("");
  const [streaming, setStreaming] = React.useState(false);
  const [executingActionId, setExecutingActionId] = React.useState<string | null>(null);
  const endRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  async function loadConversation(convId: string) {
    setActiveConvId(convId);
    const res = await fetch(`/api/admin/ai/conversations?id=${convId}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages || []);
    }
  }

  async function sendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    setInput("");
    setStreaming(true);

    const tempUserMsg: AiMessage = {
      id: `u_${Date.now()}`,
      conversation_id: activeConvId || "",
      role: "user",
      content: trimmed,
      tool_calls: [],
      proposed_action: null,
      tokens_used: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const tempAssistantId = `a_${Date.now()}`;
    const tempAssistantMsg: AiMessage & { structured?: StructuredPayload } = {
      id: tempAssistantId,
      conversation_id: activeConvId || "",
      role: "assistant",
      content: "",
      tool_calls: [],
      proposed_action: null,
      tokens_used: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg, tempAssistantMsg]);

    try {
      const res = await fetch("/api/admin/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          conversationId: activeConvId,
        }),
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "AI request failed." }));
        throw new Error(err.error || "AI request failed.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const chunk of lines) {
          const line = chunk.trim();
          if (!line.startsWith("data:")) continue;
          const jsonText = line.slice(5).trim();
          if (!jsonText || jsonText === "[DONE]") continue;
          const event = JSON.parse(jsonText);

          if (event.type === "meta" && event.conversation) {
            setActiveConvId(event.conversation.id);
            setConversations((prev) => {
              const exists = prev.some((c) => c.id === event.conversation.id);
              return exists ? prev : [event.conversation, ...prev];
            });
          } else if (event.type === "tool") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempAssistantId
                  ? { ...m, tool_calls: [...m.tool_calls, event.tool] }
                  : m
              )
            );
          } else if (event.type === "token") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempAssistantId
                  ? { ...m, content: m.content + event.text }
                  : m
              )
            );
          } else if (event.type === "structured") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === tempAssistantId
                  ? {
                      ...m,
                      structured: event.structured,
                      proposed_action: event.proposedAction || m.proposed_action,
                    }
                  : m
              )
            );
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Assistant error.";
      toast.error(msg);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempAssistantId ? { ...m, content: `Error: ${msg}` } : m
        )
      );
    } finally {
      setStreaming(false);
    }
  }

  async function confirmProposedAction(messageId: string, action: ProposedAction) {
    setExecutingActionId(action.id);
    try {
      const res = await fetch("/api/admin/ai/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not execute action.");
        return;
      }
      toast.success(data.summary || "Action executed and logged to audit trail");
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.proposed_action
            ? {
                ...m,
                proposed_action: {
                  ...m.proposed_action,
                  executed: true,
                  executed_result: data.summary,
                },
              }
            : m
        )
      );
    } finally {
      setExecutingActionId(null);
    }
  }

  return (
    <div className="flex h-full bg-[#FFFFFF]">
      {/* Conversation Sidebar on full-page view */}
      {!compact ? (
        <div className="hidden md:flex w-64 flex-col border-r border-[#DFD7CA] bg-[#FAF7F2] shrink-0">
          <div className="p-3 border-b border-[#DFD7CA]">
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              onClick={() => {
                setActiveConvId(null);
                setMessages([]);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> New Thread
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#EFE9DF]">
            {conversations.length === 0 ? (
              <p className="p-4 text-xs text-[#6B5F55]">
                Your DB assistant threads appear here.
              </p>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => loadConversation(conv.id)}
                  className={cn(
                    "w-full text-left px-3.5 py-3 text-xs hover:bg-[#EFE9DF] cursor-pointer",
                    activeConvId === conv.id
                      ? "bg-[#EFE9DF] font-medium text-[#0E0C0B]"
                      : "text-[#4E433B]"
                  )}
                >
                  <div className="truncate">{conv.title}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-[#8E8276]">
                    {conv.model}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}

      {/* Main Chat Pane */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {!compact ? (
          <div className="md:hidden px-3 py-2 border-b border-[#DFD7CA] bg-[#FAF7F2] flex items-center gap-2 shrink-0">
            <select
              aria-label="Switch assistant thread"
              value={activeConvId || ""}
              onChange={(e) => {
                if (!e.target.value) {
                  setActiveConvId(null);
                  setMessages([]);
                } else {
                  loadConversation(e.target.value);
                }
              }}
              className="flex-1 min-w-0 h-9 bg-[#FFFFFF] border border-[#DFD7CA] px-2.5 text-xs rounded-[2px]"
            >
              <option value="">New conversation thread</option>
              {conversations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="bg-[#FFFFFF] shrink-0"
              onClick={() => {
                setActiveConvId(null);
                setMessages([]);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> New
            </Button>
          </div>
        ) : null}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 sm:space-y-5">
          {messages.length === 0 ? (
            <div className="py-6 space-y-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8A5A3C]">
                  <Bot className="h-3.5 w-3.5" /> DB-Only Intelligence · Zero Hallucination
                </div>
                <h3 className="font-display text-2xl tracking-[-0.02em] text-[#0E0C0B]">
                  Ask only about your Fosters Media database.
                </h3>
                <p className="text-xs text-[#6B5F55] leading-relaxed max-w-lg">
                  Every answer is pulled live from your database tables with exact sources and
                  filters cited. Off-topic general questions and encrypted secrets (bank numbers,
                  PAN, raw PINs) are automatically blocked.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendPrompt(p)}
                    className="text-left border border-[#DFD7CA] bg-[#FAF7F2] hover:border-[#0E0C0B] hover:bg-[#FFFFFF] p-3 rounded-[2px] text-xs text-[#2E2620] transition-colors cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex flex-col gap-2",
                  m.role === "user" ? "items-end" : "items-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[92%] rounded-[2px] px-4 py-3 text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-[#0E0C0B] text-[#F7F3EC]"
                      : "bg-[#FAF7F2] border border-[#DFD7CA] text-[#0E0C0B] w-full"
                  )}
                >
                  {m.tool_calls && m.tool_calls.length > 0 ? (
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {m.tool_calls.map((t, idx) => (
                        <span
                          key={`${t.name}-${idx}`}
                          className="inline-flex items-center gap-1 font-mono text-[10px] bg-[#FFFFFF] border border-[#DFD7CA] px-2 py-0.5 text-[#4E433B]"
                        >
                          <Database className="h-2.5 w-2.5 text-[#8A5A3C]" />
                          {t.name}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <div className="text-[13px] leading-relaxed space-y-0.5">
                    {m.content
                      ? m.role === "user"
                        ? m.content
                        : renderRichLines(m.content)
                      : streaming
                        ? "Querying live database..."
                        : ""}
                  </div>

                  {/* Inline Tables */}
                  {m.structured?.tables?.map((tbl) => (
                    <div
                      key={tbl.title}
                      className="mt-4 border border-[#DFD7CA] bg-[#FFFFFF] rounded-[2px] overflow-hidden"
                    >
                      <div className="px-3 py-2 border-b border-[#EFE9DF] font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B5F55]">
                        {tbl.title}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-[#EFE9DF] bg-[#FAF7F2] text-left">
                              {tbl.columns.map((col) => (
                                <th
                                  key={col}
                                  className="px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#6B5F55]"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EFE9DF]">
                            {tbl.rows.map((row, ri) => (
                              <tr key={ri}>
                                {tbl.columns.map((col) => (
                                  <td key={col} className="px-3 py-2 tabular-nums text-[#0E0C0B]">
                                    {String(row[col] ?? "—")}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}

                  {/* Inline Compact Chart */}
                  {m.structured?.chart && m.structured.chart.data.length > 0 ? (
                    <div className="mt-4 border border-[#DFD7CA] bg-[#FFFFFF] p-3 rounded-[2px]">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B5F55] mb-2">
                        {m.structured.chart.title}
                      </div>
                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={m.structured.chart.data}>
                            <XAxis
                              dataKey={m.structured.chart.xKey}
                              tick={{ fontSize: 10, fill: "#6B5F55" }}
                            />
                            <YAxis tick={{ fontSize: 10, fill: "#6B5F55" }} />
                            <Tooltip
                              formatter={(val: unknown) =>
                                typeof val === "number" && val >= 1000
                                  ? formatINR(val)
                                  : String(val)
                              }
                            />
                            <Bar
                              dataKey={m.structured.chart.yKey}
                              fill="#3B2418"
                              isAnimationActive={false}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ) : null}

                  {/* Deep Links */}
                  {m.structured?.links && m.structured.links.length > 0 ? (
                    <div className="mt-3 pt-2.5 border-t border-[#EFE9DF] flex flex-wrap gap-2">
                      {m.structured.links.map((lk) => (
                        <Link
                          key={lk.href + lk.label}
                          href={lk.href}
                          className="inline-flex items-center gap-1 text-[11px] font-mono bg-[#FFFFFF] border border-[#DFD7CA] px-2.5 py-1 hover:border-[#0E0C0B] text-[#0E0C0B]"
                        >
                          {lk.label} <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {/* Proposed Write Action Card (requires explicit Admin confirmation) */}
                  {m.proposed_action ? (
                    <div className="mt-4 border border-[#8A5A3C] bg-[#FFFFFF] p-4 rounded-[2px] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8A5A3C]">
                          Proposed Action — Confirmation Required
                        </span>
                        <span className="font-mono text-[10px] text-[#6B5F55]">
                          {m.proposed_action.type}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#0E0C0B]">
                        {m.proposed_action.summary}
                      </p>
                      <pre className="text-[11px] font-mono bg-[#FAF7F2] border border-[#EFE9DF] p-2.5 overflow-x-auto text-[#4E433B]">
                        {JSON.stringify(m.proposed_action.payload, null, 2)}
                      </pre>
                      {m.proposed_action.executed ? (
                        <div className="inline-flex items-center gap-1.5 text-xs text-[#344B32] font-medium">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>{m.proposed_action.executed_result || "Executed & audit logged."}</span>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="accent"
                          disabled={executingActionId === m.proposed_action.id}
                          onClick={() => confirmProposedAction(m.id, m.proposed_action!)}
                        >
                          {executingActionId === m.proposed_action.id
                            ? "Executing..."
                            : "Confirm & Execute (Audit Logged)"}
                        </Button>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-3 sm:p-3.5 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:pb-3.5 border-t border-[#DFD7CA] bg-[#FAF7F2] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={streaming}
            placeholder="Ask about campaigns, creators, visits, INR payouts, leads, or audit logs..."
            className="flex-1 min-w-0 h-11 sm:h-10 bg-[#FFFFFF] border border-[#DFD7CA] px-3 text-[16px] sm:text-sm rounded-[2px] focus:outline-none focus:border-[#0E0C0B]"
          />
          <Button type="submit" variant="primary" size="md" disabled={streaming || !input.trim()}>
            {streaming ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" strokeWidth={1.5} />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
