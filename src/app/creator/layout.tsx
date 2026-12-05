import * as React from "react";
import { requireCreatorSession } from "@/lib/auth/session";
import { listNotificationsForUser, listVisits } from "@/lib/data/repository";
import { CreatorShell } from "@/components/creator/CreatorShell";

export default async function CreatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireCreatorSession();
  const allowedSet = new Set(session.allowedCampaignIds);

  const [notifications, visits] = await Promise.all([
    listNotificationsForUser(session.userId),
    listVisits({ influencer_id: session.influencer!.id }),
  ]);

  const allowedVisitIds = new Set(
    visits.filter((v) => allowedSet.has(v.campaign_id)).map((v) => v.id)
  );

  // Only show notifications referencing unlocked campaigns or general payout notices
  const scopedNotifications = notifications.filter((n) => {
    if (!n.link) return true;
    if (n.link.startsWith("/creator/campaigns/")) {
      const cid = n.link.replace("/creator/campaigns/", "").split("/")[0];
      return allowedSet.has(cid);
    }
    if (n.link.startsWith("/creator/visits/")) {
      const vid = n.link.replace("/creator/visits/", "").split("/")[0];
      return allowedVisitIds.has(vid);
    }
    return true;
  });

  return (
    <CreatorShell
      user={{
        full_name: session.profile.full_name,
        email: session.profile.email,
        handle: session.influencer?.handle_instagram || "",
      }}
      unlockedCount={session.allowedCampaignIds.length}
      notifications={scopedNotifications}
    >
      {children}
    </CreatorShell>
  );
}
