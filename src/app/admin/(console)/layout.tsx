import * as React from "react";
import { requireAdminSession } from "@/lib/auth/session";
import { getAdminShellMeta } from "@/lib/data/repository";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();
  const { pendingReviewsCount, newLeadsCount, notifications } = await getAdminShellMeta(
    session.userId
  );

  return (
    <AdminShell
      user={{
        full_name: session.profile.full_name,
        email: session.profile.email,
      }}
      pendingReviewsCount={pendingReviewsCount}
      newLeadsCount={newLeadsCount}
      notifications={notifications}
    >
      {children}
    </AdminShell>
  );
}
