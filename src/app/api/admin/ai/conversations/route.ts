import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { listAiConversations, listAiMessages } from "@/lib/data/repository";

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const messages = await listAiMessages(id);
    return NextResponse.json({ messages });
  }

  const conversations = await listAiConversations(guard.session.userId);
  return NextResponse.json({ conversations });
}
