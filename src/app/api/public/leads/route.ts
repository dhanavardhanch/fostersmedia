import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createLead } from "@/lib/data/repository";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Please enter a valid work email"),
  phone: z.string().trim().max(25).optional().default(""),
  company: z.string().trim().min(2, "Please enter your brand or company name"),
  budget_inr: z.string().trim().optional().default(""),
  timeline: z.string().trim().optional().default(""),
  message: z.string().trim().min(12, "Tell us briefly about your campaign goals (min 12 chars)"),
  // Honeypot spam field — must remain empty
  website_url: z.string().optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`public-lead:${ip}`, 6, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many enquiries submitted. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check the form fields." },
      { status: 400 }
    );
  }

  // Silently accept & drop honeypot spam
  if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
    return NextResponse.json({ ok: true, id: "accepted" });
  }

  const lead = await createLead({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    company: parsed.data.company,
    budget_inr: parsed.data.budget_inr,
    timeline: parsed.data.timeline,
    message: parsed.data.message,
    source: "website_contact",
  });

  return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
}
