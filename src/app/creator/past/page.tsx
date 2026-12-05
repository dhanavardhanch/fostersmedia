import { redirect } from "next/navigation";

/**
 * Past Campaigns view has been removed — creators only view their active assigned campaigns.
 */
export default function CreatorPastRedirectPage() {
  redirect("/creator/campaigns");
}
