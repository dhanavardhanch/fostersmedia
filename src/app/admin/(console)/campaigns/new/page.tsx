import { listBrands, listInfluencers } from "@/lib/data/repository";
import { CampaignWizardClient } from "@/components/admin/CampaignWizardClient";

export const dynamic = "force-dynamic";

export default async function NewCampaignPage() {
  const [brands, influencers] = await Promise.all([listBrands(), listInfluencers()]);
  return <CampaignWizardClient initialBrands={brands} influencers={influencers} />;
}
