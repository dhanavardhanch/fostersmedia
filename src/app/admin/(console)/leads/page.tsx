import { listCreatorApplications, listLeads } from "@/lib/data/repository";
import { LeadsInboxClient } from "@/components/admin/LeadsInboxClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const [leads, applications] = await Promise.all([
    listLeads(),
    listCreatorApplications(),
  ]);
  return <LeadsInboxClient leads={leads} applications={applications} />;
}
