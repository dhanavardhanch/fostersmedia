import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { INFLUENCER_TEMPLATE_HEADERS } from "@/lib/domain/calculations";

const SAMPLE_ROWS = [
  {
    full_name: "Aisha Kapoor",
    email: "aisha.kapoor@example.in",
    phone: "+91 98201 55120",
    instagram_handle: "@aishastable",
    instagram_followers: 115000,
    youtube_handle: "AishaTable",
    youtube_subscribers: 28000,
    niche: "Food & Dining, Specialty Coffee",
    city: "Mumbai",
    state: "Maharashtra",
    language: "English, Hindi",
    engagement_rate: 5.6,
    rate_per_post: 30000,
    bio: "Mumbai cafe journals, single-origin coffee tastings, and bakery guides.",
    notes: "Preferred for Bandra & Fort weekend visits.",
  },
  {
    full_name: "Karthik Iyer",
    email: "karthik.iyer@example.in",
    phone: "+91 98450 22918",
    instagram_handle: "@karthikobjects",
    instagram_followers: 88000,
    youtube_handle: "",
    youtube_subscribers: 0,
    niche: "Tech & Design, Horology",
    city: "Bengaluru",
    state: "Karnataka",
    language: "English, Tamil, Kannada",
    engagement_rate: 6.2,
    rate_per_post: 26000,
    bio: "Industrial design reviews, mechanical timepieces, and desk architecture.",
    notes: "Strong reels retention above 65%.",
  },
];

const INSTRUCTIONS_ROWS = [
  ["Column", "Required", "Format / Notes"],
  ["full_name", "Yes", "Creator full legal or professional name (min 2 chars)"],
  ["email", "Yes", "Unique valid email address used for Creator Portal login"],
  ["phone", "No", "Phone / WhatsApp number with +91 country code"],
  ["instagram_handle", "Yes", "Instagram handle (with or without leading @)"],
  ["instagram_followers", "Yes", "Whole integer count (e.g. 115000)"],
  ["youtube_handle", "No", "YouTube channel handle or name"],
  ["youtube_subscribers", "No", "Whole integer subscriber count (0 if none)"],
  ["niche", "No", "Comma-separated niches (e.g. Food & Dining, Skincare)"],
  ["city", "Yes", "Primary Indian city (e.g. Mumbai, Bengaluru, New Delhi)"],
  ["state", "No", "State name (e.g. Maharashtra, Karnataka)"],
  ["language", "No", "Comma-separated languages (e.g. English, Hindi, Marathi)"],
  ["engagement_rate", "No", "Average engagement percentage between 0 and 100 (e.g. 5.6)"],
  ["rate_per_post", "No", "Standard INR rate per post (numbers only, e.g. 30000)"],
  ["bio", "No", "Short editorial bio summarizing audience and style"],
  ["notes", "No", "Internal Fosters Media producer notes (never visible to creator)"],
];

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") || "xlsx").toLowerCase();

  const headers = [...INFLUENCER_TEMPLATE_HEADERS];
  const sheet = XLSX.utils.json_to_sheet(SAMPLE_ROWS, { header: headers });

  if (format === "csv") {
    const csv = XLSX.utils.sheet_to_csv(sheet);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="fosters-media-influencers-template.csv"',
      },
    });
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet, "Influencers");
  const instructionsSheet = XLSX.utils.aoa_to_sheet(INSTRUCTIONS_ROWS);
  XLSX.utils.book_append_sheet(wb, instructionsSheet, "Instructions");

  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="fosters-media-influencers-template.xlsx"',
    },
  });
}
