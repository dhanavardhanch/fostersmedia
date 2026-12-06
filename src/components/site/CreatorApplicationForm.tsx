"use client";

import * as React from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function CreatorApplicationForm() {
  const [submitted, setSubmitted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    full_name: "",
    email: "",
    phone: "",
    instagram_handle: "",
    instagram_followers: "",
    youtube_handle: "",
    youtube_subscribers: "",
    niche: "",
    city: "",
    state: "",
    language: "English, Hindi",
    avg_engagement_rate: "",
    rate_per_post: "",
    portfolio_url: "",
    bio: "",
    website_url: "", // Honeypot
  });

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/public/creator-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please review your details.");
        return;
      }
      setSubmitted(true);
      toast.success("Creator application received");
    } catch {
      setError("Network error submitting your application.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="border border-[#DFDDD6] bg-[#FFFFFF] p-8 sm:p-10 rounded-[2px] space-y-4">
        <CheckCircle2 className="h-7 w-7 text-[#344B32]" strokeWidth={1.5} />
        <h3 className="font-display text-2xl tracking-[-0.02em] text-[#0D0D0C]">
          Application logged with our casting desk.
        </h3>
        <p className="text-sm text-[#4E433B] leading-relaxed">
          Our producer team reviews new creator profiles every Tuesday and Friday. If your
          audience fits upcoming briefs in {form.city || "your city"}, we will provision
          your Fosters Media Creator Portal and email your invite.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#DFDDD6] bg-[#FFFFFF] p-7 sm:p-10 rounded-[2px] space-y-5"
    >
      {/* Hidden honeypot field */}
      <input
        type="text"
        name="website_url"
        tabIndex={-1}
        autoComplete="off"
        value={form.website_url}
        onChange={(e) => update("website_url", e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {error ? (
        <div
          role="alert"
          className="border border-[#DAC6C0] bg-[#F2EAE7] px-4 py-3 text-xs text-[#6B3A31]"
        >
          {error}
        </div>
      ) : null}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ca-name">Full Name *</Label>
          <Input
            id="ca-name"
            required
            placeholder="e.g. Sanya Oberoi"
            value={form.full_name}
            onChange={(e) => update("full_name", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ca-email">Email Address *</Label>
          <Input
            id="ca-email"
            type="email"
            required
            placeholder="you@domain.in"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ca-phone">Phone (WhatsApp) *</Label>
          <Input
            id="ca-phone"
            required
            placeholder="+91 98XXX XXXXX"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ca-city">Primary City *</Label>
          <Input
            id="ca-city"
            required
            placeholder="Mumbai, Bengaluru, Delhi..."
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ca-ig">Instagram Handle *</Label>
          <Input
            id="ca-ig"
            required
            placeholder="@yourhandle"
            value={form.instagram_handle}
            onChange={(e) => update("instagram_handle", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ca-igf">Instagram Followers *</Label>
          <Input
            id="ca-igf"
            type="number"
            min={500}
            required
            placeholder="85000"
            value={form.instagram_followers}
            onChange={(e) => update("instagram_followers", e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ca-yt">YouTube Channel (Optional)</Label>
          <Input
            id="ca-yt"
            placeholder="Channel name"
            value={form.youtube_handle}
            onChange={(e) => update("youtube_handle", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ca-ytf">YouTube Subscribers</Label>
          <Input
            id="ca-ytf"
            type="number"
            min={0}
            placeholder="0"
            value={form.youtube_subscribers}
            onChange={(e) => update("youtube_subscribers", e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="ca-niche">Content Niche(s) *</Label>
          <Input
            id="ca-niche"
            required
            placeholder="Food & Dining, Specialty Coffee"
            value={form.niche}
            onChange={(e) => update("niche", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ca-lang">Languages *</Label>
          <Input
            id="ca-lang"
            required
            placeholder="English, Hindi, Marathi"
            value={form.language}
            onChange={(e) => update("language", e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="ca-state">State</Label>
          <Input
            id="ca-state"
            placeholder="Maharashtra"
            value={form.state}
            onChange={(e) => update("state", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ca-er">Avg. Engagement Rate (%)</Label>
          <Input
            id="ca-er"
            type="number"
            step="0.1"
            min={0}
            max={100}
            placeholder="5.4"
            value={form.avg_engagement_rate}
            onChange={(e) => update("avg_engagement_rate", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ca-rate">Typical Rate / Post (INR)</Label>
          <Input
            id="ca-rate"
            type="number"
            min={0}
            placeholder="25000"
            value={form.rate_per_post}
            onChange={(e) => update("rate_per_post", e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="ca-bio">About your audience &amp; editorial style *</Label>
        <Textarea
          id="ca-bio"
          required
          placeholder="Tell us what categories you cover, typical formats, and the brands your audience responds to."
          value={form.bio}
          onChange={(e) => update("bio", e.target.value)}
        />
      </div>

      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={loading}>
        {loading ? "Submitting application..." : "Submit creator application"}
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </Button>
    </form>
  );
}
