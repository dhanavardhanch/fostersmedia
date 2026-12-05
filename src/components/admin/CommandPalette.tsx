"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Search, Users, Briefcase, Building2, ArrowRight } from "lucide-react";

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<{
    influencers: SearchHit[];
    campaigns: SearchHit[];
    brands: SearchHit[];
  }>({ influencers: [], campaigns: [], brands: [] });

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/admin/search?q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) setResults(data);
        })
        .catch(() => null);
    }, 120);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  function go(href: string) {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E0C0B]/60 flex items-start justify-center pt-[12vh] px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <Command
        shouldFilter={false}
        className="w-full max-w-xl bg-[#FFFFFF] border border-[#DFD7CA] rounded-[2px] overflow-hidden"
      >
        <div className="flex items-center gap-2.5 border-b border-[#EFE9DF] px-4 py-3">
          <Search className="h-4 w-4 text-[#8E8276]" strokeWidth={1.5} />
          <Command.Input
            value={query}
            onValueChange={setQuery}
            autoFocus
            placeholder="Search influencers, campaigns, brands, or jump to a section..."
            className="w-full bg-transparent text-sm text-[#0E0C0B] placeholder:text-[#8E8276] focus:outline-none"
          />
          <kbd className="font-mono text-[10px] border border-[#DFD7CA] px-1.5 py-0.5 text-[#6B5F55]">
            ESC
          </kbd>
        </div>

        <Command.List className="max-h-[380px] overflow-y-auto p-2 space-y-2">
          <Command.Empty className="py-8 text-center text-xs text-[#6B5F55]">
            No matching influencers, campaigns, or brands found.
          </Command.Empty>

          {results.campaigns.length > 0 ? (
            <Command.Group
              heading="Campaigns"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[#8E8276]"
            >
              {results.campaigns.map((c) => (
                <Command.Item
                  key={c.id}
                  onSelect={() => go(c.href)}
                  className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-[2px] text-sm cursor-pointer aria-selected:bg-[#F7F3EC]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Briefcase className="h-3.5 w-3.5 text-[#8A5A3C] shrink-0" strokeWidth={1.5} />
                    <span className="truncate font-medium text-[#0E0C0B]">{c.title}</span>
                  </div>
                  <span className="text-xs text-[#6B5F55] shrink-0">{c.subtitle}</span>
                </Command.Item>
              ))}
            </Command.Group>
          ) : null}

          {results.influencers.length > 0 ? (
            <Command.Group
              heading="Influencers"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[#8E8276]"
            >
              {results.influencers.map((inf) => (
                <Command.Item
                  key={inf.id}
                  onSelect={() => go(inf.href)}
                  className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-[2px] text-sm cursor-pointer aria-selected:bg-[#F7F3EC]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Users className="h-3.5 w-3.5 text-[#3B2418] shrink-0" strokeWidth={1.5} />
                    <span className="truncate font-medium text-[#0E0C0B]">{inf.title}</span>
                  </div>
                  <span className="text-xs text-[#6B5F55] shrink-0">{inf.subtitle}</span>
                </Command.Item>
              ))}
            </Command.Group>
          ) : null}

          {results.brands.length > 0 ? (
            <Command.Group
              heading="Brands"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[#8E8276]"
            >
              {results.brands.map((b) => (
                <Command.Item
                  key={b.id}
                  onSelect={() => go(b.href)}
                  className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-[2px] text-sm cursor-pointer aria-selected:bg-[#F7F3EC]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Building2 className="h-3.5 w-3.5 text-[#6B5F55] shrink-0" strokeWidth={1.5} />
                    <span className="truncate font-medium text-[#0E0C0B]">{b.title}</span>
                  </div>
                  <span className="text-xs text-[#6B5F55] shrink-0">{b.subtitle}</span>
                </Command.Item>
              ))}
            </Command.Group>
          ) : null}

          <Command.Group
            heading="Quick Actions"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[#8E8276]"
          >
            {[
              { label: "New Campaign Wizard", href: "/admin/campaigns/new" },
              { label: "Proof Review Queue", href: "/admin/reviews" },
              { label: "Payments Ledger", href: "/admin/payments" },
              { label: "Open Grok AI Assistant", href: "/admin/assistant" },
            ].map((act) => (
              <Command.Item
                key={act.href}
                onSelect={() => go(act.href)}
                className="flex items-center justify-between px-2.5 py-2 rounded-[2px] text-sm cursor-pointer aria-selected:bg-[#F7F3EC]"
              >
                <span>{act.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#8E8276]" />
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
