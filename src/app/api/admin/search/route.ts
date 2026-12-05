import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { listBrands, listCampaigns, listInfluencers } from "@/lib/data/repository";

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const [influencers, campaigns, brands] = await Promise.all([
    listInfluencers(),
    listCampaigns(),
    listBrands(),
  ]);

  const matchedInfluencers = influencers
    .filter(
      (i) =>
        !q ||
        i.profile.full_name.toLowerCase().includes(q) ||
        i.handle_instagram.toLowerCase().includes(q) ||
        i.city.toLowerCase().includes(q)
    )
    .slice(0, 6)
    .map((i) => ({
      id: i.id,
      title: i.profile.full_name,
      subtitle: `${i.handle_instagram} · ${i.city}`,
      href: `/admin/influencers/${i.id}`,
    }));

  const matchedCampaigns = campaigns
    .filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.brand.name.toLowerCase().includes(q)
    )
    .slice(0, 6)
    .map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: `${c.brand.name} · ${c.status}`,
      href: `/admin/campaigns/${c.id}`,
    }));

  const matchedBrands = brands
    .filter(
      (b) =>
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.industry.toLowerCase().includes(q)
    )
    .slice(0, 5)
    .map((b) => ({
      id: b.id,
      title: b.name,
      subtitle: b.industry || b.contact_email,
      href: `/admin/campaigns?brand=${b.id}`,
    }));

  return NextResponse.json({
    influencers: matchedInfluencers,
    campaigns: matchedCampaigns,
    brands: matchedBrands,
  });
}
