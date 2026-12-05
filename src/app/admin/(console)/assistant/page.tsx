import { requireAdminSession } from "@/lib/auth/session";
import { listAiConversations } from "@/lib/data/repository";
import { AiAssistantPanel } from "@/components/admin/AiAssistantPanel";
import { getAiConfig } from "@/lib/env";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminAssistantPage() {
  const session = await requireAdminSession();
  const conversations = await listAiConversations(session.userId);
  const ai = getAiConfig();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[#DFD7CA]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
            Strict Database-Only Assistant
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
            Fosters DB Assistant
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="ink">DB-Only · Read-Only</Badge>
          <Badge variant="ok">
            {ai.configured
              ? `${ai.providerLabel} (${ai.model})`
              : "Built-in DB Analyst (No API Key)"}
          </Badge>
        </div>
      </div>

      <div className="border border-[#DFD7CA] rounded-[2px] h-[calc(100dvh-250px)] sm:h-[calc(100dvh-235px)] lg:h-[calc(100dvh-195px)] min-h-[420px] overflow-hidden">
        <AiAssistantPanel initialConversations={conversations} />
      </div>
    </div>
  );
}
