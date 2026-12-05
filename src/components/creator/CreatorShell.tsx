"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Briefcase,
  IndianRupee,
  User,
  Bell,
  LogOut,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import { TvMark } from "@/components/brand/TvMark";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Notification } from "@/types/database";

const CREATOR_NAV = [
  { href: "/creator", label: "Dashboard", icon: LayoutGrid, exact: true },
  { href: "/creator/campaigns", label: "Assigned Campaigns", icon: Briefcase },
  { href: "/creator/payments", label: "Payments", icon: IndianRupee },
  { href: "/creator/profile", label: "Profile", icon: User },
];

export function CreatorShell({
  user,
  unlockedCount,
  notifications,
  children,
}: {
  user: { full_name: string; email: string; handle: string };
  unlockedCount: number;
  notifications: Notification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [pinModalOpen, setPinModalOpen] = React.useState(false);
  const [extraPin, setExtraPin] = React.useState("");
  const [unlocking, setUnlocking] = React.useState(false);
  const [pinError, setPinError] = React.useState<string | null>(null);
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const unread = notifications.filter((n) => !n.read_at).length;

  async function handleUnlockAnotherCampaign(e: React.FormEvent) {
    e.preventDefault();
    setUnlocking(true);
    setPinError(null);
    try {
      const res = await fetch("/api/auth/unlock-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: extraPin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || "Could not unlock campaign with that PIN.");
        return;
      }
      const names = (data.newlyUnlocked || [])
        .map((c: { title: string }) => c.title)
        .join(", ");
      toast.success(`Unlocked: ${names || "additional campaign"}`);
      setExtraPin("");
      setPinModalOpen(false);
      router.refresh();
    } catch {
      setPinError("Network error while verifying Campaign PIN.");
    } finally {
      setUnlocking(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.replace("/login");
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F7F3EC] text-[#0E0C0B] pb-20 md:pb-0">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0E0C0B] text-[#F7F3EC] border-b border-[#2C241E]">
        {pendingHref ? (
          <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-[#2C241E]">
            <div className="h-full w-2/3 bg-[#8A5A3C] animate-pulse" />
          </div>
        ) : null}
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <Link href="/creator" className="flex items-center gap-2 min-w-0">
              <TvMark size={22} className="text-[#F7F3EC] shrink-0" />
              <span className="font-display text-[15px] sm:text-base tracking-[-0.02em] truncate">fosters media</span>
              <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.14em] text-[#A99D91] border border-[#2C241E] px-1.5 py-0.5 shrink-0">
                Creator
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {CREATOR_NAV.map((item) => {
                const activeTarget = pendingHref || pathname;
                const active = item.exact
                  ? activeTarget === item.href
                  : activeTarget === item.href || activeTarget.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (pathname !== item.href) setPendingHref(item.href);
                    }}
                    className={cn(
                      "px-3 py-1.5 text-xs rounded-[2px] transition-colors duration-100 active:scale-[0.985]",
                      active
                        ? "bg-[#3B2418] text-[#F7F3EC] font-medium"
                        : "text-[#B6AA9C] hover:text-[#F7F3EC]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Multi-campaign PIN unlock button */}
            <button
              type="button"
              onClick={() => {
                setPinError(null);
                setExtraPin("");
                setPinModalOpen(true);
              }}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs text-[#F7F3EC] border border-[#3B2418] bg-[#1A1512] hover:border-[#8A5A3C] rounded-[2px] cursor-pointer"
              title="Unlock another assigned campaign using its PIN"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#8A5A3C]" strokeWidth={1.5} />
              <span className="hidden sm:inline">+ Campaign PIN</span>
              <span className="font-mono text-[10px] text-[#A99D91]">({unlockedCount})</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative h-9 w-9 inline-flex items-center justify-center border border-[#2C241E] rounded-[2px] hover:bg-[#1E1916] cursor-pointer"
              >
                <Bell className="h-4 w-4 text-[#F7F3EC]" strokeWidth={1.5} />
                {unread > 0 ? (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 bg-[#8A5A3C] text-[#FFFFFF] text-[10px] font-mono flex items-center justify-center">
                    {unread}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 bg-[#FFFFFF] text-[#0E0C0B] border border-[#DFD7CA] rounded-[2px] z-40">
                  <div className="px-4 py-2.5 border-b border-[#EFE9DF] flex justify-between items-center text-xs">
                    <span className="font-mono uppercase text-[10px] tracking-[0.14em] text-[#6B5F55]">
                      Updates
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[#6B5F55]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EFE9DF]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#6B5F55]">No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <Link
                          key={n.id}
                          href={n.link || "/creator"}
                          onClick={() => setNotifOpen(false)}
                          className="block px-4 py-3 hover:bg-[#FAF7F2]"
                        >
                          <div className="text-xs font-medium">{n.title}</div>
                          <div className="text-[11px] text-[#6B5F55] mt-0.5">{n.body}</div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs text-[#C7BBB0] hover:text-[#FFFFFF] border border-[#2C241E] rounded-[2px] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 sm:py-8">
        <div key={pathname} className="animate-enter">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav (4 items — no Past Campaigns) */}
      <nav
        aria-label="Creator mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0E0C0B] text-[#F7F3EC] border-t border-[#2C241E] grid grid-cols-4 pb-safe"
      >
        {CREATOR_NAV.map((item) => {
          const Icon = item.icon;
          const activeTarget = pendingHref || pathname;
          const active = item.exact
            ? activeTarget === item.href
            : activeTarget === item.href || activeTarget.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                if (pathname !== item.href) setPendingHref(item.href);
              }}
              className={cn(
                "flex flex-col items-center justify-center min-h-[56px] py-2 gap-1 text-[10px] font-medium touch-manipulation transition-colors",
                active ? "text-[#F7F3EC] bg-[#3B2418]" : "text-[#A99D91]"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.6} />
              <span className="truncate max-w-full px-1">
                {item.href === "/creator/campaigns" ? "Campaigns" : item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Modal: Unlock another assigned campaign by PIN */}
      <Modal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title="Unlock Another Assigned Campaign"
        description={`Signed in as ${user.email}. Enter the PIN for another active campaign assigned to you to view both side by side.`}
      >
        <form onSubmit={handleUnlockAnotherCampaign} className="space-y-4">
          {pinError ? (
            <div
              role="alert"
              className="border border-[#DAC6C0] bg-[#F2EAE7] px-3.5 py-2.5 text-xs text-[#6B3A31]"
            >
              {pinError}
            </div>
          ) : null}
          <div>
            <Label htmlFor="extra-campaign-pin">Campaign PIN (4–8 digits)</Label>
            <Input
              id="extra-campaign-pin"
              type="text"
              inputMode="numeric"
              maxLength={8}
              required
              autoFocus
              placeholder="739204"
              value={extraPin}
              onChange={(e) => setExtraPin(e.target.value.replace(/\D/g, ""))}
              className="font-mono text-lg tracking-[0.26em] text-center"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#EFE9DF]">
            <Button type="button" variant="outline" onClick={() => setPinModalOpen(false)}>
              Cancel
            </Button>
            <Button id="unlock-pin-submit" type="submit" variant="accent" disabled={unlocking}>
              {unlocking ? "Verifying..." : "Unlock Campaign"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
