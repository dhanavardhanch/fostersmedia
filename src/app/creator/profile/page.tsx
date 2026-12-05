import { requireCreatorSession } from "@/lib/auth/session";
import { getPayoutDetails } from "@/lib/data/repository";
import { CreatorProfileClient } from "@/components/creator/CreatorProfileClient";

export const dynamic = "force-dynamic";

export default async function CreatorProfilePage() {
  const session = await requireCreatorSession();
  const influencer = session.influencer!;

  const payout = await getPayoutDetails(influencer.id, {
    decrypt: true,
    actor: { id: session.userId, email: session.email },
  });

  return <CreatorProfileClient influencer={influencer} initialPayout={payout} />;
}
