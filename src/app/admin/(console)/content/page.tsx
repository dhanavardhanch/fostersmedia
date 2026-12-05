import { getSiteContent } from "@/lib/data/repository";
import { SiteContentEditorClient } from "@/components/admin/SiteContentEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminSiteContentPage() {
  const content = await getSiteContent();
  return <SiteContentEditorClient initialContent={content} />;
}
