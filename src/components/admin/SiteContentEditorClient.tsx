"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Save, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { SiteContentConfig } from "@/content/site";

export function SiteContentEditorClient({
  initialContent,
}: {
  initialContent: SiteContentConfig;
}) {
  const router = useRouter();
  const [content, setContent] = React.useState<SiteContentConfig>(initialContent);
  const [logosText, setLogosText] = React.useState(initialContent.clientLogos.join(", "));
  const [saving, setSaving] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: SiteContentConfig = {
        ...content,
        clientLogos: logosText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        toast.error("Failed to save site content.");
        return;
      }
      toast.success("Public website content updated live");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#DFD7CA]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A5A3C]">
            Public Website CMS
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-[-0.03em] text-[#0E0C0B]">
            Site Content Editor
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="h-9 px-3.5 inline-flex items-center gap-1.5 border border-[#DFD7CA] bg-white text-xs rounded-[2px] hover:border-[#0E0C0B]"
          >
            Preview Site <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Button type="submit" variant="accent" size="sm" className="h-9" disabled={saving}>
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Publish Changes"}
          </Button>
        </div>
      </div>

      {/* Hero Section */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Copy</CardTitle>
          <CardDescription>Displayed at the top of the public homepage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Eyebrow Label</Label>
            <Input
              value={content.hero.eyebrow}
              onChange={(e) =>
                setContent({ ...content, hero: { ...content.hero, eyebrow: e.target.value } })
              }
            />
          </div>
          <div>
            <Label>Main Headline</Label>
            <Input
              value={content.hero.headline}
              onChange={(e) =>
                setContent({ ...content, hero: { ...content.hero, headline: e.target.value } })
              }
            />
          </div>
          <div>
            <Label>Subheadline</Label>
            <Textarea
              rows={2}
              value={content.hero.subheadline}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, subheadline: e.target.value },
                })
              }
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Primary CTA Label</Label>
              <Input
                value={content.hero.primaryCta}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, primaryCta: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label>Mascot Plate Caption</Label>
              <Input
                value={content.hero.mascotCaption}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, mascotCaption: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Numbers Strip */}
      <Card>
        <CardHeader>
          <CardTitle>Agency Numbers Strip</CardTitle>
          <CardDescription>Replace benchmark figures with audited agency totals anytime</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {content.stats.map((st, idx) => (
            <div key={idx} className="border border-[#DFD7CA] bg-[#FAF7F2] p-3.5 space-y-2">
              <div>
                <Label>Value</Label>
                <Input
                  value={st.value}
                  onChange={(e) => {
                    const next = [...content.stats];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setContent({ ...content, stats: next });
                  }}
                />
              </div>
              <div>
                <Label>Label</Label>
                <Input
                  value={st.label}
                  onChange={(e) => {
                    const next = [...content.stats];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setContent({ ...content, stats: next });
                  }}
                />
              </div>
              <div>
                <Label>Footnote</Label>
                <Input
                  value={st.footnote}
                  onChange={(e) => {
                    const next = [...content.stats];
                    next[idx] = { ...next[idx], footnote: e.target.value };
                    setContent({ ...content, stats: next });
                  }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Case Studies Titles & Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Featured Case Studies ({content.caseStudies.length})</CardTitle>
          <CardDescription>Edit headline results and summaries displayed in Selected Work</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {content.caseStudies.map((cs, idx) => (
            <div key={cs.slug} className="border border-[#DFD7CA] p-4 rounded-[2px] grid sm:grid-cols-12 gap-3">
              <div className="sm:col-span-3">
                <Label>Brand</Label>
                <Input
                  value={cs.brand}
                  onChange={(e) => {
                    const next = [...content.caseStudies];
                    next[idx] = { ...next[idx], brand: e.target.value };
                    setContent({ ...content, caseStudies: next });
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Headline Metric</Label>
                <Input
                  value={cs.headlineMetric}
                  onChange={(e) => {
                    const next = [...content.caseStudies];
                    next[idx] = { ...next[idx], headlineMetric: e.target.value };
                    setContent({ ...content, caseStudies: next });
                  }}
                />
              </div>
              <div className="sm:col-span-7">
                <Label>Case Title</Label>
                <Input
                  value={cs.title}
                  onChange={(e) => {
                    const next = [...content.caseStudies];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setContent({ ...content, caseStudies: next });
                  }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Logos Marquee & Testimonial */}
      <Card>
        <CardHeader>
          <CardTitle>Client Logos Marquee &amp; Testimonial</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Marquee Brand Names (comma-separated)</Label>
            <Input value={logosText} onChange={(e) => setLogosText(e.target.value)} />
          </div>
          <div>
            <Label>Testimonial Quote</Label>
            <Textarea
              rows={3}
              value={content.testimonial.quote}
              onChange={(e) =>
                setContent({
                  ...content,
                  testimonial: { ...content.testimonial, quote: e.target.value },
                })
              }
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <Label>Author</Label>
              <Input
                value={content.testimonial.author}
                onChange={(e) =>
                  setContent({
                    ...content,
                    testimonial: { ...content.testimonial, author: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label>Role</Label>
              <Input
                value={content.testimonial.title}
                onChange={(e) =>
                  setContent({
                    ...content,
                    testimonial: { ...content.testimonial, title: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label>Company</Label>
              <Input
                value={content.testimonial.company}
                onChange={(e) =>
                  setContent({
                    ...content,
                    testimonial: { ...content.testimonial, company: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
