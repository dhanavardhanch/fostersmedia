import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createCreatorApplication } from "@/lib/data/repository";

const appSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().min(8, "Enter a valid phone number"),
  instagram_handle: z.string().trim().min(2, "Instagram handle is required"),
  instagram_followers: z.coerce.number().int().min(500, "Minimum 500 followers required"),
  youtube_handle: z.string().trim().optional().default(""),
  youtube_subscribers: z.coerce.number().int().min(0).optional().default(0),
  niche: z.string().trim().min(2, "Select or enter at least one niche"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().optional().default(""),
  language: z.string().trim().min(2, "Enter primary language(s)"),
  avg_engagement_rate: z.coerce.number().min(0).max(100).default(0),
  rate_per_post: z.coerce.number().min(0).default(0),
  portfolio_url: z.string().trim().optional().default(""),
  bio: z.string().trim().min(12, "Share a short note on your content style (min 12 chars)"),
  // Honeypot spam field
  website_url: z.string().optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`public-creator-app:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many applications submitted. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = appSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please review your application details." },
      { status: 400 }
    );
  }

  if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
    return NextResponse.json({ ok: true, id: "accepted" });
  }

  const created = await createCreatorApplication({
    full_name: parsed.data.full_name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    instagram_handle: parsed.data.instagram_handle,
    instagram_followers: parsed.data.instagram_followers,
    youtube_handle: parsed.data.youtube_handle,
    youtube_subscribers: parsed.data.youtube_subscribers,
    niche: parsed.data.niche
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    city: parsed.data.city,
    state: parsed.data.state,
    language: parsed.data.language
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    avg_engagement_rate: parsed.data.avg_engagement_rate,
    rate_per_post: parsed.data.rate_per_post,
    portfolio_url: parsed.data.portfolio_url,
    bio: parsed.data.bio,
  });

  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}
