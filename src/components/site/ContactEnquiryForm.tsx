"use client";

import * as React from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";

export function ContactEnquiryForm() {
  const [submitted, setSubmitted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    budget_inr: "₹5,00,000 – ₹10,00,000",
    timeline: "Next 30 days",
    message: "",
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
      const res = await fetch("/api/public/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check all required fields.");
        return;
      }
      setSubmitted(true);
      toast.success("Campaign brief submitted");
    } catch {
      setError("Network error submitting your enquiry.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="border border-[#DFDDD6] bg-[#FFFFFF] p-8 sm:p-10 rounded-[2px] space-y-4">
        <CheckCircle2 className="h-7 w-7 text-[#344B32]" strokeWidth={1.5} />
        <h3 className="font-display text-2xl tracking-[-0.02em] text-[#0D0D0C]">
          Brief received. A producer will reply within one working day.
        </h3>
        <p className="text-sm text-[#4E433B] leading-relaxed">
          We have logged your enquiry for <strong>{form.company}</strong>. Expect a
          preliminary city &amp; creator shortlist tailored to your budget range.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#DFDDD6] bg-[#FFFFFF] p-7 sm:p-10 rounded-[2px] space-y-5"
    >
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
          <Label htmlFor="lead-name">Your Name *</Label>
          <Input
            id="lead-name"
            required
            placeholder="e.g. Rhea Kulkarni"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="lead-company">Brand / Company *</Label>
          <Input
            id="lead-company"
            required
            placeholder="e.g. Kora Roasters"
            value={form.company}
            onChange={(e) => update("company", e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="lead-email">Work Email *</Label>
          <Input
            id="lead-email"
            type="email"
            required
            placeholder="name@brand.in"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="lead-phone">Phone (Optional)</Label>
          <Input
            id="lead-phone"
            placeholder="+91 98XXX XXXXX"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="lead-budget">Estimated Campaign Budget (INR)</Label>
          <Select
            id="lead-budget"
            value={form.budget_inr}
            onChange={(e) => update("budget_inr", e.target.value)}
          >
            <option value="₹2,50,000 – ₹5,00,000">₹2,50,000 – ₹5,00,000</option>
            <option value="₹5,00,000 – ₹10,00,000">₹5,00,000 – ₹10,00,000</option>
            <option value="₹10,00,000 – ₹25,00,000">₹10,00,000 – ₹25,00,000</option>
            <option value="₹25,00,000+">₹25,00,000+</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="lead-timeline">Target Launch Window</Label>
          <Input
            id="lead-timeline"
            placeholder="e.g. January 2027"
            value={form.timeline}
            onChange={(e) => update("timeline", e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="lead-message">Campaign Brief &amp; Cities *</Label>
        <Textarea
          id="lead-message"
          required
          rows={4}
          placeholder="Tell us what you are launching, target cities or stores, and what success looks like."
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
        />
      </div>

      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={loading}>
        {loading ? "Sending brief..." : "Submit campaign enquiry"}
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </Button>
    </form>
  );
}
