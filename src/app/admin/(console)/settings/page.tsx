import { listAdminProfiles, listAuditLogs } from "@/lib/data/repository";
import { getRecentEmailLog } from "@/lib/email/mailer";
import {
  getAiConfig,
  isResendConfigured,
  isSupabaseAdminConfigured,
} from "@/lib/env";
import { SettingsAuditClient } from "@/components/admin/SettingsAuditClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [admins, auditLogs] = await Promise.all([
    listAdminProfiles(),
    listAuditLogs({ limit: 150 }),
  ]);
  const ai = getAiConfig();

  return (
    <SettingsAuditClient
      admins={admins}
      auditLogs={auditLogs}
      emailLog={getRecentEmailLog()}
      envStatus={{
        supabase: isSupabaseAdminConfigured(),
        aiConfigured: ai.configured,
        aiProvider: ai.providerLabel,
        aiModel: ai.model,
        resend: isResendConfigured(),
      }}
    />
  );
}
