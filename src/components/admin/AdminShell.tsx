"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CheckSquare,
  IndianRupee,
  FileBarChart2,
  Inbox,
  FileText,
  Settings,
  Bot,
  Search,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ShieldCheck,
  X,
  Menu,
} from "lucide-react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Notification } from "@/types/database";

const CommandPalette = dynamic(
  () => import("./CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

const AiAssistantPanel = dynamic(
  () => import("./AiAssistantPanel").then((m) => m.AiAssistantPanel),
  {
    ssr: false,
    loading: () => (
      <div className="p-6 text-xs font-mono uppercase tracking-[0.14em] text-[#6B5F55]">
        Loading DB Assistant...
      </div>
    ),
  }
);

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/influencers", label: "Influencers", icon: Users },
  { href: "/admin/campaigns", label: "Campaigns", icon: Briefcase },
  { href: "/admin/reviews", label: "Proof Reviews", icon: CheckSquare, badgeKey: "reviews" as const },
  { href: "/admin/payments", label: "Payments", icon: IndianRupee },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart2 },
  { href: "/admin/leads", label: "Leads & Apps", icon: Inbox, badgeKey: "leads" as const },
  { href: "/admin/content", label: "Site Content", icon: FileText },
  { href: "/admin/assistant", label: "AI Assistant", icon: Bot },
  { href: "/admin/settings", label: "Settings & Audit", icon: Settings },
];

export function AdminShell({
  user,
  pendingReviewsCount,
  newLeadsCount,
  notifications,
  children,
}: {
  user: { full_name: string; email: string };
  pendingReviewsCount: number;
  newLeadsCount: number;
  notifications: Notification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  async function handleLogout(everywhere = false) {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ everywhere }),
    });
    toast.success(everywhere ? "Signed out of all devices" : "Signed out");
    router.replace("/admin/login");
  }

  return (
    <div className="min-h-screen flex bg-[#F7F3EC] text-[#0E0C0B]">
      {/* Desktop Left Sidebar (Ink Black #0E0C0B) */}
      <aside
        className={cn(
          "hidden lg:flex flex-col bg-[#0E0C0B] text-[#F7F3EC] border-r border-[#2C241E] transition-[width] duration-200 shrink-0",
          collapsed ? "w-[72px]" : "w-[244px]"
        )}
      >
        <div className="h-16 px-3.5 flex items-center justify-between border-b border-[#2A221C]">
          <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden group">
            <span className="h-9 w-9 shrink-0 rounded-[3px] bg-[#F7F3EC] ring-1 ring-[#F7F3EC]/20 overflow-hidden inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.04]">
              <Image
                src="/brand/logo.png"
                alt="Fosters Media"
                width={56}
                height={56}
                className="w-full h-full object-cover object-top scale-[1.46] translate-y-[16%] mix-blend-multiply"
                priority
              />
            </span>
            {!collapsed ? (
              <span className="flex flex-col leading-none min-w-0">
                <span className="font-display font-semibold text-[16px] tracking-[-0.03em] text-[#F7F3EC] truncate">
                  fosters media
                </span>
                <span className="text-[9px] uppercase tracking-[0.18em] text-[#8E8276] mt-0.5">
                  Admin Desk
                </span>
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 text-[#A99D91] hover:text-[#F7F3EC] hover:bg-[#1E1916] rounded-[2px] cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const activeTarget = pendingHref || pathname;
            const active = item.exact
              ? activeTarget === item.href
              : activeTarget === item.href || activeTarget.startsWith(`${item.href}/`);
            const badge =
              item.badgeKey === "reviews"
                ? pendingReviewsCount
                : item.badgeKey === "leads"
                  ? newLeadsCount
                  : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  if (pathname !== item.href) setPendingHref(item.href);
                }}
                className={cn(
                  "flex items-center justify-between gap-2.5 px-3 py-2 rounded-[2px] text-[13px] transition-colors duration-100 active:scale-[0.99]",
                  active
                    ? "bg-[#3B2418] text-[#F7F3EC] font-medium"
                    : "text-[#B6AA9C] hover:text-[#F7F3EC] hover:bg-[#1A1614]"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  {!collapsed ? <span className="truncate">{item.label}</span> : null}
                </span>
                {!collapsed && badge > 0 ? (
                  <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#8A5A3C] text-[#FFFFFF] rounded-[2px] tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#2C241E] space-y-2">
          {!collapsed ? (
            <div className="px-2 py-1.5">
              <div className="text-xs font-medium text-[#F7F3EC] truncate">{user.full_name}</div>
              <div className="text-[11px] text-[#8E8276] truncate">{user.email}</div>
              <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.12em] text-[#B6AA9C]">
                <ShieldCheck className="h-3 w-3 text-[#8A5A3C]" /> Producer Session
              </div>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => handleLogout(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#B6AA9C] hover:text-[#F7F3EC] hover:bg-[#1A1614] rounded-[2px] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            {!collapsed ? <span>Sign out</span> : null}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Nav */}
      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#0E0C0B]/65"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <div className="w-[272px] max-w-[84vw] h-[100dvh] bg-[#0E0C0B] text-[#F7F3EC] flex flex-col p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
            <div className="flex items-center justify-between pb-4 border-b border-[#2A221C]">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 shrink-0 rounded-[3px] bg-[#F7F3EC] overflow-hidden inline-flex items-center justify-center">
                  <Image
                    src="/brand/logo.png"
                    alt="Fosters Media"
                    width={56}
                    height={56}
                    className="w-full h-full object-cover object-top scale-[1.46] translate-y-[16%] mix-blend-multiply"
                  />
                </span>
                <span className="font-display font-semibold text-base tracking-[-0.03em]">fosters media</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="h-9 w-9 inline-flex items-center justify-center text-[#A99D91] hover:text-[#F7F3EC] rounded-[2px]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 py-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const activeTarget = pendingHref || pathname;
                const active = item.exact
                  ? activeTarget === item.href
                  : activeTarget === item.href || activeTarget.startsWith(`${item.href}/`);
                const badge =
                  item.badgeKey === "reviews"
                    ? pendingReviewsCount
                    : item.badgeKey === "leads"
                      ? newLeadsCount
                      : 0;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (pathname !== item.href) setPendingHref(item.href);
                      setMobileNavOpen(false);
                    }}
                    className={cn(
                      "min-h-[42px] flex items-center justify-between gap-2.5 px-3 py-2 rounded-[2px] text-sm transition-colors",
                      active ? "bg-[#3B2418] text-[#F7F3EC] font-medium" : "text-[#B6AA9C] hover:text-[#F7F3EC]"
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badge > 0 ? (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#8A5A3C] text-[#FFFFFF] rounded-[2px] tabular-nums">
                        {badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-[#2C241E] pt-3 space-y-2">
              <div className="px-2">
                <div className="text-xs font-medium text-[#F7F3EC] truncate">{user.full_name}</div>
                <div className="text-[11px] text-[#8E8276] truncate">{user.email}</div>
              </div>
              <button
                type="button"
                onClick={() => handleLogout(false)}
                className="w-full min-h-[40px] flex items-center gap-2 px-3 py-2 text-xs text-[#C7BBB0] hover:bg-[#1A1614] rounded-[2px]"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-15 bg-[#FFFFFF] border-b border-[#DFD7CA] px-4 sm:px-6 flex items-center justify-between gap-3">
          {pendingHref ? (
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-[2px] bg-[#EFE9DF] overflow-hidden"
            >
              <div className="h-full w-2/3 bg-[#8A5A3C] animate-pulse" />
            </div>
          ) : null}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden h-9 w-9 shrink-0 inline-flex items-center justify-center border border-[#DFD7CA] rounded-[2px] touch-manipulation"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="h-9 px-2.5 sm:px-3 flex-1 sm:flex-none sm:w-80 min-w-0 flex items-center justify-between gap-2 bg-[#FAF7F2] border border-[#DFD7CA] rounded-[2px] text-xs text-[#6B5F55] hover:border-[#0E0C0B] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span className="truncate sm:hidden">Search...</span>
                <span className="truncate hidden sm:inline">Search influencers, campaigns, brands...</span>
              </span>
              <kbd className="hidden sm:inline font-mono text-[10px] border border-[#DFD7CA] bg-white px-1.5 py-0.5 text-[#4E433B]">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Persistent AI Assistant Drawer Button */}
            <button
              type="button"
              onClick={() => setAiDrawerOpen(true)}
              className="h-9 px-3 inline-flex items-center gap-2 bg-[#0E0C0B] text-[#F7F3EC] text-xs font-medium rounded-[2px] hover:bg-[#3B2418] transition-colors cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5 text-[#C8B8A6]" strokeWidth={1.5} />
              <span className="hidden sm:inline">DB Assistant</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative h-9 w-9 inline-flex items-center justify-center border border-[#DFD7CA] bg-white rounded-[2px] hover:bg-[#FAF7F2] cursor-pointer"
              >
                <Bell className="h-4 w-4 text-[#0E0C0B]" strokeWidth={1.5} />
                {unreadCount > 0 ? (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 bg-[#8A5A3C] text-[#FFFFFF] text-[10px] font-mono flex items-center justify-center rounded-[2px]">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 bg-[#FFFFFF] border border-[#DFD7CA] rounded-[2px] z-40">
                  <div className="px-4 py-3 border-b border-[#EFE9DF] flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#4E433B]">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#6B5F55] hover:text-[#0E0C0B]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EFE9DF]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#6B5F55]">All caught up.</p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <Link
                          key={n.id}
                          href={n.link || "/admin"}
                          onClick={() => setNotifOpen(false)}
                          className="block px-4 py-3 hover:bg-[#FAF7F2]"
                        >
                          <div className="text-xs font-medium text-[#0E0C0B]">{n.title}</div>
                          <div className="text-[11px] text-[#6B5F55] mt-0.5 line-clamp-2">
                            {n.body}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8 max-w-[1600px] w-full mx-auto min-w-0">
          <div key={pathname} className="animate-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar for quick thumb navigation */}
      <nav
        aria-label="Admin mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0E0C0B] text-[#F7F3EC] border-t border-[#2C241E] grid grid-cols-5 pb-safe"
      >
        {[
          { href: "/admin", label: "Home", icon: LayoutDashboard, exact: true },
          { href: "/admin/influencers", label: "Creators", icon: Users },
          { href: "/admin/campaigns", label: "Campaigns", icon: Briefcase },
          { href: "/admin/reviews", label: "Reviews", icon: CheckSquare, badge: pendingReviewsCount },
        ].map((item) => {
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
                "relative flex flex-col items-center justify-center min-h-[56px] py-2 gap-1 text-[10px] font-medium touch-manipulation transition-colors",
                active ? "bg-[#3B2418] text-[#F7F3EC]" : "text-[#A99D91]"
              )}
            >
              <span className="relative">
                <Icon className="h-4 w-4" strokeWidth={1.6} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2.5 h-3.5 min-w-[14px] px-1 bg-[#8A5A3C] text-[#FFFFFF] text-[9px] flex items-center justify-center rounded-[2px] tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              <span className="truncate max-w-full px-1">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="flex flex-col items-center justify-center min-h-[56px] py-2 gap-1 text-[10px] font-medium text-[#A99D91] touch-manipulation cursor-pointer"
        >
          <Menu className="h-4 w-4" strokeWidth={1.6} />
          <span>More</span>
        </button>
      </nav>

      {/* Cmd+K Palette (lazy-loaded only when opened) */}
      {cmdOpen ? <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} /> : null}

      {/* Persistent Right-Side DB AI Assistant Drawer */}
      {aiDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 bg-[#0E0C0B]/45 flex justify-end"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setAiDrawerOpen(false);
          }}
        >
          <div className="w-full sm:max-w-xl h-[100dvh] bg-[#FFFFFF] sm:border-l border-[#DFD7CA] flex flex-col">
            <div className="h-14 px-5 border-b border-[#DFD7CA] bg-[#0E0C0B] text-[#F7F3EC] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <Bot className="h-4 w-4 text-[#C8B8A6]" strokeWidth={1.5} />
                <span className="font-display text-base">Fosters DB Assistant</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A99D91] border border-[#2C241E] px-1.5 py-0.5">
                  DB-Only · Read-Only
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/admin/assistant"
                  onClick={() => setAiDrawerOpen(false)}
                  className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#C8B8A6] hover:text-[#FFFFFF]"
                >
                  Full view
                </Link>
                <button
                  type="button"
                  onClick={() => setAiDrawerOpen(false)}
                  aria-label="Close AI drawer"
                  className="p-1 text-[#A99D91] hover:text-[#F7F3EC] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <AiAssistantPanel compact />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
