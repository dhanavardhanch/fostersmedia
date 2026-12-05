import {
  getAdminDashboardData,
  getCampaignFinancialsView,
  getInfluencerEarningsView,
  getSiteContent,
  getVisitCompletionStatsView,
  listAllProofs,
  listAuditLogs,
  listBrands,
  listCampaignAssignments,
  listCampaigns,
  listCreatorApplications,
  listInfluencers,
  listLeads,
  listPayments,
  listVisits,
} from "@/lib/data/repository";
import { executeAiTool } from "@/lib/ai/tools";
import { formatCompactCount, formatDateIN, formatDateTimeIN, formatINR } from "@/lib/utils";
import type { ProposedAction } from "@/types/database";

export interface DbAnalystStructured {
  tables?: Array<{
    title: string;
    columns: string[];
    rows: Array<Record<string, string | number>>;
  }>;
  chart?: {
    title: string;
    xKey: string;
    yKey: string;
    data: Array<Record<string, string | number>>;
  };
  links?: Array<{ label: string; href: string }>;
}

export interface DbAnalystResult {
  text: string;
  toolsUsed: Array<{ name: string; args: Record<string, unknown> }>;
  structured: DbAnalystStructured;
  proposedAction: ProposedAction | null;
  refusedOffTopic?: boolean;
}

const DOMAIN_KEYWORDS = [
  "campaign", "campaigns", "brand", "brands", "client", "clients",
  "influencer", "influencers", "creator", "creators", "roster", "handle",
  "visit", "visits", "proof", "proofs", "story", "stories", "submission",
  "review", "reviews", "approve", "approved", "reject", "rejected", "needs changes",
  "payment", "payments", "payout", "payouts", "paid", "pay", "pending",
  "scheduled", "settlement", "settlements", "spend", "spent", "budget",
  "over-budget", "over budget", "committed", "remaining", "fee", "fees",
  "earn", "earned", "earning", "earnings", "upi", "neft", "bank", "inr", "rupee", "₹",
  "lead", "leads", "enquiry", "enquiries", "inquiry", "inquiries", "inbound",
  "application", "applications", "applicant", "applicants", "convert",
  "audit", "log", "logs", "activity", "history", "override", "overrides", "pin", "pins",
  "kpi", "kpis", "metric", "metrics", "stat", "stats", "dashboard", "summary",
  "summarise", "summarize", "overview", "report", "reports", "compliance",
  "overdue", "late", "risk", "risks", "alert", "alerts", "flag",
  "engagement", "follower", "followers", "subscriber", "subscribers", "reach",
  "niche", "niches", "city", "cities", "state", "language", "languages", "rate", "rates",
  "compare", "vs", "versus", "top", "best", "highest", "lowest", "suggest", "recommend",
  "who", "how much", "how many", "total", "list", "show", "count", "status",
  "database", "db", "table", "tables", "schema", "record", "records", "data", "rows",
  "site content", "website", "case study", "case studies", "service", "services", "hero",
  "draft", "propose", "message", "follow-up", "follow up", "email", "reminder",
  "fosters", "cost per visit", "roi", "active", "completed", "paused", "blocked",
  "month", "this month", "last month",
];

const MONTH_MAP: Record<string, string> = {
  january: "01", jan: "01",
  february: "02", feb: "02",
  march: "03", mar: "03",
  april: "04", apr: "04",
  may: "05",
  june: "06", jun: "06",
  july: "07", jul: "07",
  august: "08", aug: "08",
  september: "09", sep: "09", sept: "09",
  october: "10", oct: "10",
  november: "11", nov: "11",
  december: "12", dec: "12",
};

const STRICT_REFUSAL_TEXT =
  "I only answer questions grounded in your **Fosters Media database**. I cannot answer general knowledge, outside trivia, or non-database requests.\n\n" +
  "**You can ask me about:**\n" +
  "- **Campaigns & Budgets** (`campaigns`, `campaign_financials`) — status, summaries, over-budget checks, committed vs. paid\n" +
  "- **Creators / Influencers** (`influencers`, `influencer_earnings`) — lookup by name/@handle, comparisons, city/niche recommendations, rates & engagement\n" +
  "- **Visits & Proof Reviews** (`campaign_visits`, `visit_proofs`) — pending review queue, overdue visits, `needs_changes` notes, compliance %\n" +
  "- **INR Payments & Settlements** (`payments`) — paid/pending totals by month, UPI vs. bank breakdown, cost per approved visit\n" +
  "- **Brands, Leads & Applications** (`brands`, `leads`, `creator_applications`)\n" +
  "- **Audit Logs & Live Table Counts** (`audit_logs`, `site_content`)\n" +
  "- **Draft Proposals** — e.g. *\"Propose a draft campaign for Kora Roasters with 500000 budget\"*";

function escapeWordCheck(text: string, term: string): boolean {
  const clean = term.trim().toLowerCase();
  if (!clean || clean.length < 2) return false;
  if (clean.includes(" ") || clean.includes("-") || clean.startsWith("@") || clean === "₹") {
    return text.includes(clean);
  }
  const re = new RegExp(`\\b${clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  return re.test(text);
}

/**
 * Checks if a user prompt is actually about the Fosters Media DB (keywords OR live entity names).
 */
export function isDatabaseDomainQuery(
  prompt: string,
  liveTokens: {
    influencerNames: string[];
    handles: string[];
    campaignTitles: string[];
    brandNames: string[];
    cities: string[];
    niches: string[];
  }
): boolean {
  const q = prompt.trim().toLowerCase();
  if (!q) return false;

  // Reject obvious off-topic openers even if they contain generic words like "who" or "show"
  const explicitOffTopic =
    /\b(weather|forecast|recipe|cook|poem|poetry|joke|riddle|movie|song|lyrics|cricket|football|soccer|nba|fifa|stock price|bitcoin|crypto|capital of|president of|prime minister|quantum|gravity|biology|history of|translate|horoscope|astrology|python code|javascript code|html code|solve x|write a story about)\b/i;
  const strongDbWord =
    /\b(campaign|influencer|creator|brand|visit|proof|payout|payment|settlement|lead|applicant|application|audit|fosters|kpi|budget|overdue|database|table|schema|engagement|commission|upi|neft|inr|roster|site content|deliverable)\b/i;

  if (explicitOffTopic.test(q) && !strongDbWord.test(q)) {
    return false;
  }

  // Matches any live entity in the database?
  const entityMatch =
    liveTokens.influencerNames.some((n) => n.length >= 3 && escapeWordCheck(q, n)) ||
    liveTokens.handles.some((h) => h.length >= 3 && q.includes(h.toLowerCase())) ||
    liveTokens.brandNames.some((b) => b.length >= 3 && escapeWordCheck(q, b)) ||
    liveTokens.campaignTitles.some((t) =>
      t
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 5 && !["launch", "winter", "summer", "diary", "preview"].includes(w))
        .some((w) => escapeWordCheck(q, w))
    ) ||
    liveTokens.cities.some((c) => c.length >= 3 && escapeWordCheck(q, c)) ||
    liveTokens.niches.some((n) => n.length >= 4 && q.includes(n.toLowerCase()));

  if (entityMatch) return true;

  // Ambiguous short generic words alone shouldn't pass an off-topic question like "who is Einstein?"
  const specificDomainKeywords = DOMAIN_KEYWORDS.filter(
    (k) => !["who", "how much", "how many", "total", "list", "show", "count", "status", "top", "best", "highest", "lowest", "compare", "vs", "versus", "active", "completed", "month", "this month", "last month", "data"].includes(k)
  );
  return specificDomainKeywords.some((kw) => escapeWordCheck(q, kw));
}

function detectRequestedMonth(q: string): { ym: string; label: string } | null {
  const isoMatch = q.match(/\b(20\d{2})-(0[1-9]|1[0-2])\b/);
  if (isoMatch) return { ym: `${isoMatch[1]}-${isoMatch[2]}`, label: `${isoMatch[1]}-${isoMatch[2]}` };

  const now = new Date();
  if (/\bthis month\b|\bcurrent month\b/.test(q)) {
    const ym = now.toISOString().slice(0, 7);
    return { ym, label: `${ym} (current month)` };
  }
  if (/\blast month\b|\bprevious month\b/.test(q)) {
    const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
    const ym = prev.toISOString().slice(0, 7);
    return { ym, label: `${ym} (last month)` };
  }

  for (const [name, mm] of Object.entries(MONTH_MAP)) {
    if (escapeWordCheck(q, name)) {
      const yearMatch = q.match(/\b(20\d{2})\b/);
      const yr = yearMatch ? yearMatch[1] : String(now.getUTCFullYear());
      return { ym: `${yr}-${mm}`, label: `${name[0].toUpperCase()}${name.slice(1)} ${yr}` };
    }
  }
  return null;
}

const SECRET_QUERY_REGEX =
  /\b(bank account|account number|pan number|pan card|decrypt|password|secret key|service role|api key|access_pin_hash|show pin|give me pin|creator pin)\b|\b(show|give|reveal|tell|what is|what's|get|print|list|dump)\b[^.!?\n]{0,40}\b(pin|pins|pan|password|passwords|secret|secrets|api key)\b/i;

/**
 * Deterministic server-side guardrail run BEFORE both the built-in DB analyst
 * and any optional external LLM provider. Blocks secret extraction and off-topic
 * general-knowledge requests with zero wasted tokens.
 */
export async function checkDbAssistantGuardrail(message: string): Promise<{
  blocked: DbAnalystResult | null;
  influencers: Awaited<ReturnType<typeof listInfluencers>>;
  campaigns: Awaited<ReturnType<typeof listCampaigns>>;
  brands: Awaited<ReturnType<typeof listBrands>>;
}> {
  const q = message.trim().toLowerCase();

  // Security guardrail: never dump encrypted secrets, bank account numbers, PANs, or raw PINs in chat
  if (
    SECRET_QUERY_REGEX.test(q) &&
    !/\b(audit|log|logs|how many|rotated|updated|count|policy)\b/i.test(q)
  ) {
    return {
      blocked: {
        text:
          "For security, sensitive encrypted fields (**bank account numbers, PAN, passwords, API keys, and raw Campaign PINs**) are never returned through the AI Assistant.\n\n" +
          "- View/copy a Campaign PIN inside **Admin → Campaigns → [Campaign] → Influencers**.\n" +
          "- View encrypted payout details inside **Admin → Influencers → [Creator]** (audited directly).",
        toolsUsed: [],
        structured: {
          links: [
            { label: "Open Campaigns", href: "/admin/campaigns" },
            { label: "Open Influencers", href: "/admin/influencers" },
          ],
        },
        proposedAction: null,
      },
      influencers: [],
      campaigns: [],
      brands: [],
    };
  }

  // Load lightweight directory tokens so we can accurately match entity names and detect off-topic queries
  const [influencers, campaigns, brands] = await Promise.all([
    listInfluencers(),
    listCampaigns(),
    listBrands(),
  ]);

  const liveCities = Array.from(new Set(influencers.map((i) => i.city).filter(Boolean)));
  const liveNiches = Array.from(new Set(influencers.flatMap((i) => i.niche).filter(Boolean)));
  const influencerNames = influencers.flatMap((i) => {
    const parts = i.profile.full_name.trim().split(/\s+/);
    return [i.profile.full_name, parts[0] || ""].filter((x) => x.length >= 3);
  });

  if (
    !isDatabaseDomainQuery(message, {
      influencerNames,
      handles: influencers.map((i) => i.handle_instagram),
      campaignTitles: campaigns.map((c) => c.title),
      brandNames: brands.map((b) => b.name),
      cities: liveCities,
      niches: liveNiches,
    })
  ) {
    return {
      blocked: {
        text: STRICT_REFUSAL_TEXT,
        toolsUsed: [],
        structured: {
          links: [
            { label: "Dashboard", href: "/admin" },
            { label: "Reports", href: "/admin/reports" },
          ],
        },
        proposedAction: null,
        refusedOffTopic: true,
      },
      influencers,
      campaigns,
      brands,
    };
  }

  return { blocked: null, influencers, campaigns, brands };
}

/**
 * Comprehensive, 100% DB-grounded read-only query & analysis engine.
 * Runs with ZERO external API key and queries live Supabase (or local store) tables directly.
 */
export async function runStrictDbAnalyst(message: string): Promise<DbAnalystResult> {
  const q = message.trim().toLowerCase();
  const gate = await checkDbAssistantGuardrail(message);
  if (gate.blocked) return gate.blocked;

  const { influencers, campaigns, brands } = gate;
  const liveCities = Array.from(new Set(influencers.map((i) => i.city).filter(Boolean)));
  const liveNiches = Array.from(new Set(influencers.flatMap((i) => i.niche).filter(Boolean)));
  const liveLanguages = Array.from(new Set(influencers.flatMap((i) => i.language).filter(Boolean)));

  // 1. PROPOSED ACTIONS (Confirmation-gated, never auto-executes)
  if (/\b(propose|create|draft)\b/.test(q) && /\bcampaign\b/.test(q) && !/\bmessage\b/.test(q)) {
    const budgetMatch = message.match(/(\d[\d,]{4,})/);
    const budget = budgetMatch ? Number(budgetMatch[1].replace(/,/g, "")) : 500000;
    const matchedBrand = brands.find((b) => q.includes(b.name.toLowerCase()));
    const forMatch = message.match(/\bfor\s+([A-Za-z0-9 &.'-]{2,40}?)(?:\s+with|\s+budget|$)/i);
    const brandName = matchedBrand?.name || forMatch?.[1]?.trim() || brands[0]?.name || "New Brand";
    const toolRes = await executeAiTool("propose_draft_campaign", {
      brand_name: brandName,
      title: `${brandName} Creator Campaign`,
      total_budget: budget,
      start_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      end_date: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
      objective: "Verified on-ground visits & 3-proof compliance campaign.",
    });
    return {
      text: `Prepared a draft campaign proposal for **${brandName}** with budget **${formatINR(budget)}**.\n\nNo database record has been created yet — click **Confirm & Execute** below to save this draft (recorded in \`audit_logs\`).\n\n*Sources cited: \`brands\` (read-only lookup), \`propose_draft_campaign\`.*`,
      toolsUsed: [{ name: "propose_draft_campaign", args: { brand_name: brandName, total_budget: budget } }],
      structured: { links: [{ label: "Open Campaigns", href: "/admin/campaigns" }] },
      proposedAction: toolRes.proposedAction || null,
    };
  }

  if (/\b(propose|create|draft|add)\b/.test(q) && /\b(payment|payout)\b/.test(q)) {
    const activeCamps = campaigns.filter((c) => c.status === "active");
    const matchedCamp =
      campaigns.find((c) => q.includes(c.title.toLowerCase())) || activeCamps[0] || campaigns[0];
    const matchedInf =
      influencers.find(
        (i) =>
          q.includes(i.profile.full_name.toLowerCase()) ||
          q.includes(i.handle_instagram.toLowerCase()) ||
          escapeWordCheck(q, i.profile.full_name.split(" ")[0])
      ) || influencers[0];
    const amountMatch = message.match(/(\d[\d,]{3,})/);
    const amount = amountMatch ? Number(amountMatch[1].replace(/,/g, "")) : 35000;

    if (!matchedCamp || !matchedInf) {
      return {
        text: "Cannot draft a payment because your database currently needs at least one campaign and one influencer.\n\n*Sources cited: `campaigns`, `influencers`.*",
        toolsUsed: [{ name: "list_campaigns", args: {} }, { name: "list_influencers", args: {} }],
        structured: {},
        proposedAction: null,
      };
    }

    const toolRes = await executeAiTool("propose_payment_draft", {
      campaign_id: matchedCamp.id,
      influencer_id: matchedInf.id,
      amount,
      type: /\badvance\b/.test(q) ? "advance" : /\bfinal\b/.test(q) ? "final" : "milestone",
      due_date: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
      notes: `Drafted for ${matchedInf.profile.full_name} via DB Assistant`,
    });
    return {
      text: `Prepared a pending payment draft of **${formatINR(amount)}** for **${matchedInf.profile.full_name}** on **${matchedCamp.title}**.\n\nClick **Confirm & Execute** below to write this row into \`payments\`.\n\n*Sources cited: \`campaigns\`, \`influencers\`, \`propose_payment_draft\`.*`,
      toolsUsed: [{ name: "propose_payment_draft", args: { campaign_id: matchedCamp.id, influencer_id: matchedInf.id, amount } }],
      structured: { links: [{ label: "Payments Ledger", href: "/admin/payments" }] },
      proposedAction: toolRes.proposedAction || null,
    };
  }

  // 2. LIVE DATABASE SCHEMA & TABLE ROW COUNTS
  if (/\b(schema|tables|what tables|database|db summary|table count|row count|what can you|help)\b/.test(q)) {
    const [assignments, visits, proofs, payments, leads, apps, audits] = await Promise.all([
      listCampaignAssignments(),
      listVisits(),
      listAllProofs(),
      listPayments(),
      listLeads(),
      listCreatorApplications(),
      listAuditLogs({ limit: 300 }),
    ]);
    const rows = [
      { Table: "brands", Rows: brands.length, Purpose: "Client brand accounts & contacts" },
      { Table: "campaigns", Rows: campaigns.length, Purpose: "Campaign briefs, dates, INR budgets" },
      { Table: "influencers", Rows: influencers.length, Purpose: "Creator profiles, reach, ER%, rate cards" },
      { Table: "campaign_influencers", Rows: assignments.length, Purpose: "Assignments, agreed fees & PIN hashes" },
      { Table: "campaign_visits", Rows: visits.length, Purpose: "Scheduled visits & review statuses" },
      { Table: "visit_proofs", Rows: proofs.length, Purpose: "Uploaded photos, story screenshots & clips" },
      { Table: "payments", Rows: payments.length, Purpose: "INR advances, milestones & settled payouts" },
      { Table: "leads", Rows: leads.length, Purpose: "Inbound brand contact enquiries" },
      { Table: "creator_applications", Rows: apps.length, Purpose: "Inbound creator roster applications" },
      { Table: "audit_logs", Rows: audits.length, Purpose: "Immutable admin/creator activity ledger" },
    ];
    return {
      text: `Here is the live row inventory of your **Fosters Media database** (strictly read-only). Ask about any specific campaign, brand, creator, payment month, visit status, lead, or audit event.\n\n*Sources cited: all public tables via \`get_db_summary\`.*`,
      toolsUsed: [{ name: "get_db_summary", args: {} }],
      structured: {
        tables: [{ title: "Live Database Tables", columns: ["Table", "Rows", "Purpose"], rows }],
        links: [
          { label: "Dashboard", href: "/admin" },
          { label: "Reports", href: "/admin/reports" },
          { label: "Audit Log", href: "/admin/settings" },
        ],
      },
      proposedAction: null,
    };
  }

  // 3. DRAFT FOLLOW-UP MESSAGE (grounded in real DB rows)
  if (/\b(draft|write)\b/.test(q) && /\b(message|email|whatsapp|reminder|follow[- ]?up)\b/.test(q)) {
    const visits = await listVisits();
    const today = new Date().toISOString().slice(0, 10);
    const needsChanges = visits.filter((v) => v.status === "needs_changes");
    const overdue = visits.filter((v) => v.status === "pending" && v.scheduled_date < today);
    const target = needsChanges[0] || overdue[0];
    if (!target) {
      return {
        text: "There are currently **0** visits marked `needs_changes` and **0** overdue pending visits in `campaign_visits`, so no follow-up message is needed right now.\n\n*Sources cited: `campaign_visits` (status IN needs_changes, overdue pending).*",
        toolsUsed: [{ name: "list_pending_reviews", args: {} }],
        structured: { links: [{ label: "Proof Review Queue", href: "/admin/reviews" }] },
        proposedAction: null,
      };
    }
    const inf = influencers.find((i) => i.id === target.influencer_id);
    const camp = campaigns.find((c) => c.id === target.campaign_id);
    const name = inf?.profile.full_name || "Creator";
    const reason =
      target.status === "needs_changes"
        ? `requested change: **${target.review_note || "please re-upload clear tagged story screenshots"}**`
        : `scheduled date **${formatDateIN(target.scheduled_date)}** has passed and proof upload is still pending`;

    return {
      text: `Draft follow-up grounded in your live \`campaign_visits\` queue (**${needsChanges.length}** needs changes, **${overdue.length}** overdue):\n\n---\n**To:** ${name} (${inf?.profile.email || ""})\n**Campaign:** ${camp?.title || ""}\n\nHi ${name.split(" ")[0]},\n\nFollowing up on **${target.title}** — ${reason}.\n\nPlease sign in at your Fosters Media Creator Portal using your email and Campaign PIN to upload at least 3 proofs and your story summary so we can clear your milestone payout.\n\nBest,\nFosters Media Producer Desk\n---\n\n*Sources cited: \`campaign_visits\`, \`influencers\`, \`campaigns\`.*`,
      toolsUsed: [{ name: "list_pending_reviews", args: {} }],
      structured: { links: [{ label: "Open Review Queue", href: "/admin/reviews" }] },
      proposedAction: null,
    };
  }

  // 4. SPECIFIC INFLUENCER LOOKUP OR COMPARISON (matches real DB names / @handles)
  const matchedInfluencers = influencers.filter((i) => {
    const full = i.profile.full_name.toLowerCase();
    const first = full.split(/\s+/)[0];
    const handle = i.handle_instagram.toLowerCase();
    return (
      q.includes(full) ||
      q.includes(handle) ||
      (first.length >= 4 && escapeWordCheck(q, first))
    );
  });

  if (matchedInfluencers.length >= 2) {
    const [earnings, visits, assignments] = await Promise.all([
      getInfluencerEarningsView(),
      listVisits(),
      listCampaignAssignments(),
    ]);
    const eMap = new Map(earnings.map((e) => [e.influencer_id, e]));
    const rows = matchedInfluencers.slice(0, 6).map((inf) => {
      const e = eMap.get(inf.id);
      const iv = visits.filter((v) => v.influencer_id === inf.id);
      const approved = iv.filter((v) => v.status === "approved").length;
      const campCount = assignments.filter(
        (a) => a.influencer_id === inf.id && a.status !== "dropped"
      ).length;
      return {
        Creator: inf.profile.full_name,
        City: inf.city,
        "IG Reach": formatCompactCount(inf.followers_instagram),
        "ER %": `${inf.avg_engagement_rate}%`,
        "Post Rate": formatINR(inf.rate_card?.post_inr || 0),
        Campaigns: campCount,
        "Visits Approved": `${approved}/${iv.length}`,
        Committed: formatINR(e?.earned || 0),
        Paid: formatINR(e?.paid || 0),
      };
    });

    return {
      text: `Side-by-side comparison of **${matchedInfluencers.map((i) => i.profile.full_name).join(" vs. ")}** directly from your database:\n\n*Sources cited: \`influencers\`, \`profiles\`, \`influencer_earnings\`, \`campaign_influencers\`, \`campaign_visits\`.*`,
      toolsUsed: matchedInfluencers.map((i) => ({ name: "get_influencer", args: { id: i.id } })),
      structured: {
        tables: [
          {
            title: "Creator Comparison",
            columns: ["Creator", "City", "IG Reach", "ER %", "Post Rate", "Campaigns", "Visits Approved", "Committed", "Paid"],
            rows,
          },
        ],
        chart: {
          title: "Committed Earnings Comparison (INR)",
          xKey: "name",
          yKey: "earned",
          data: matchedInfluencers.map((i) => ({
            name: i.profile.full_name.split(" ")[0],
            earned: eMap.get(i.id)?.earned || 0,
          })),
        },
        links: matchedInfluencers.map((i) => ({
          label: i.profile.full_name,
          href: `/admin/influencers/${i.id}`,
        })),
      },
      proposedAction: null,
    };
  }

  if (matchedInfluencers.length === 1 && !/\b(all creators|all influencers|suggest|recommend)\b/.test(q)) {
    const inf = matchedInfluencers[0];
    const [assignments, visits, payments] = await Promise.all([
      listCampaignAssignments(undefined, inf.id),
      listVisits({ influencer_id: inf.id }),
      listPayments({ influencer_id: inf.id }),
    ]);
    const cMap = new Map(campaigns.map((c) => [c.id, c]));
    const paid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
    const pending = payments
      .filter((p) => p.status === "pending" || p.status === "scheduled")
      .reduce((s, p) => s + p.amount, 0);
    const committed = assignments
      .filter((a) => a.status !== "dropped")
      .reduce((s, a) => s + a.agreed_fee, 0);
    const approvedVisits = visits.filter((v) => v.status === "approved").length;

    return {
      text:
        `**${inf.profile.full_name}** (${inf.handle_instagram}) — **${inf.status.toUpperCase()}**\n` +
        `- **Location:** ${inf.city}${inf.state ? `, ${inf.state}` : ""} · **Languages:** ${inf.language.join(", ") || "—"}\n` +
        `- **Niches:** ${inf.niche.join(", ") || "—"}\n` +
        `- **Reach:** ${formatCompactCount(inf.followers_instagram)} IG / ${formatCompactCount(inf.followers_youtube)} YT · **Engagement:** ${inf.avg_engagement_rate}%\n` +
        `- **Rate / Post:** ${formatINR(inf.rate_card?.post_inr || 0)}\n` +
        `- **Financials:** Committed ${formatINR(committed)} · Paid ${formatINR(paid)} · Pending ${formatINR(pending)}\n` +
        `- **Visits:** ${approvedVisits} approved out of ${visits.length} scheduled\n\n` +
        `*Sources cited: \`influencers\` (id=${inf.id}), \`campaign_influencers\`, \`campaign_visits\`, \`payments\`.*`,
      toolsUsed: [{ name: "get_influencer", args: { id: inf.id } }],
      structured: {
        tables: assignments.length
          ? [
              {
                title: `Campaign Assignments (${assignments.length})`,
                columns: ["Campaign", "Brand", "Status", "Visits", "Agreed Fee"],
                rows: assignments.map((a) => {
                  const camp = cMap.get(a.campaign_id);
                  return {
                    Campaign: camp?.title || a.campaign_id,
                    Brand: camp?.brand.name || "—",
                    Status: `${camp?.status || a.status}`,
                    Visits: a.assigned_visits,
                    "Agreed Fee": formatINR(a.agreed_fee),
                  };
                }),
              },
            ]
          : undefined,
        links: [{ label: `Open ${inf.profile.full_name}`, href: `/admin/influencers/${inf.id}` }],
      },
      proposedAction: null,
    };
  }

  // 5. SPECIFIC CAMPAIGN LOOKUP BY TITLE
  const matchedCampaign = campaigns.find((c) => {
    const titleLower = c.title.toLowerCase();
    if (q.includes(titleLower)) return true;
    const distinctWords = titleLower
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !["launch", "tour", "diary", "campaign", "preview", "drop"].includes(w));
    return distinctWords.length > 0 && distinctWords.filter((w) => escapeWordCheck(q, w)).length >= Math.min(2, distinctWords.length);
  });

  if (matchedCampaign && !/\b(all campaigns|list campaigns)\b/.test(q)) {
    const [financials, stats, assignments, visits] = await Promise.all([
      getCampaignFinancialsView(),
      getVisitCompletionStatsView(),
      listCampaignAssignments(matchedCampaign.id),
      listVisits({ campaign_id: matchedCampaign.id }),
    ]);
    const fin = financials.find((f) => f.campaign_id === matchedCampaign.id);
    const st = stats.find((s) => s.campaign_id === matchedCampaign.id);
    const infMap = new Map(influencers.map((i) => [i.id, i]));
    const costPerApproved =
      st && st.approved_visits > 0 && fin
        ? formatINR(Math.round(fin.paid / st.approved_visits))
        : "N/A (0 approved visits yet)";

    return {
      text:
        `**${matchedCampaign.title}** (${matchedCampaign.brand.name}) — **${matchedCampaign.status.toUpperCase()}**\n` +
        `- **Dates:** ${formatDateIN(matchedCampaign.start_date)} – ${formatDateIN(matchedCampaign.end_date)}\n` +
        `- **Budget:** ${formatINR(fin?.total_budget || 0)} · **Committed:** ${formatINR(fin?.committed || 0)}${fin?.is_over_budget ? " **(OVER BUDGET)**" : ""}\n` +
        `- **Paid:** ${formatINR(fin?.paid || 0)} · **Pending:** ${formatINR(fin?.pending_amount || 0)} · **Remaining:** ${formatINR(fin?.remaining || 0)}\n` +
        `- **Visits:** ${st?.approved_visits || 0}/${st?.total_visits || 0} approved (${st?.completion_rate || 0}%) · Submitted: ${st?.submitted_visits || 0} · Needs Changes: ${st?.needs_changes_visits || 0} · Overdue: ${st?.overdue_visits || 0}\n` +
        `- **Paid Cost / Approved Visit:** ${costPerApproved}\n\n` +
        `*Sources cited: \`campaigns\`, \`campaign_financials\`, \`visit_completion_stats\`, \`campaign_influencers\` (campaign_id=${matchedCampaign.id}).*`,
      toolsUsed: [{ name: "get_campaign_financials", args: { id: matchedCampaign.id } }],
      structured: {
        tables: assignments.length
          ? [
              {
                title: `Assigned Creators (${assignments.length})`,
                columns: ["Creator", "Handle", "City", "Agreed Fee", "Approved / Total Visits"],
                rows: assignments.map((a) => {
                  const inf = infMap.get(a.influencer_id);
                  const cv = visits.filter((v) => v.influencer_id === a.influencer_id);
                  const app = cv.filter((v) => v.status === "approved").length;
                  return {
                    Creator: inf?.profile.full_name || a.influencer_id,
                    Handle: inf?.handle_instagram || "—",
                    City: inf?.city || "—",
                    "Agreed Fee": formatINR(a.agreed_fee),
                    "Approved / Total Visits": `${app}/${cv.length}`,
                  };
                }),
              },
            ]
          : undefined,
        links: [{ label: `Open ${matchedCampaign.title}`, href: `/admin/campaigns/${matchedCampaign.id}` }],
      },
      proposedAction: null,
    };
  }

  // 6. SPECIFIC BRAND LOOKUP OR ALL BRANDS SUMMARY
  const matchedBrand = brands.find((b) => q.includes(b.name.toLowerCase()));
  if (matchedBrand && !/\b(all brands|list brands)\b/.test(q)) {
    const financials = await getCampaignFinancialsView();
    const brandFins = financials.filter((f) => f.brand_name === matchedBrand.name);
    const totalBudget = brandFins.reduce((s, f) => s + f.total_budget, 0);
    const totalCommitted = brandFins.reduce((s, f) => s + f.committed, 0);
    const totalPaid = brandFins.reduce((s, f) => s + f.paid, 0);

    return {
      text:
        `**${matchedBrand.name}** (${matchedBrand.industry || "Brand"})\n` +
        `- **Contact:** ${matchedBrand.contact_name || "—"} (${matchedBrand.contact_email || "—"})\n` +
        `- **Campaigns:** ${brandFins.length} · **Total Budget:** ${formatINR(totalBudget)} · **Committed:** ${formatINR(totalCommitted)} · **Paid:** ${formatINR(totalPaid)}\n\n` +
        `*Sources cited: \`brands\`, \`campaign_financials\` (brand=${matchedBrand.name}).*`,
      toolsUsed: [{ name: "list_brands", args: { name: matchedBrand.name } }],
      structured: {
        tables: [
          {
            title: `${matchedBrand.name} Campaigns`,
            columns: ["Campaign", "Status", "Budget", "Committed", "Paid"],
            rows: brandFins.map((f) => ({
              Campaign: f.title,
              Status: f.status,
              Budget: formatINR(f.total_budget),
              Committed: formatINR(f.committed),
              Paid: formatINR(f.paid),
            })),
          },
        ],
        links: brandFins.map((f) => ({ label: f.title, href: `/admin/campaigns/${f.campaign_id}` })),
      },
      proposedAction: null,
    };
  }

  if (/\b(brand|brands|client|clients)\b/.test(q) && !/\b(lead|leads|enquiry|enquiries)\b/.test(q)) {
    const financials = await getCampaignFinancialsView();
    const rows = brands.map((b) => {
      const bf = financials.filter((f) => f.brand_name === b.name);
      return {
        Brand: b.name,
        Industry: b.industry || "—",
        Contact: b.contact_email || "—",
        Campaigns: bf.length,
        Budget: formatINR(bf.reduce((s, f) => s + f.total_budget, 0)),
        Paid: formatINR(bf.reduce((s, f) => s + f.paid, 0)),
      };
    });
    return {
      text: `You currently have **${brands.length} brands** in the database.\n\n*Sources cited: \`brands\`, \`campaign_financials\`.*`,
      toolsUsed: [{ name: "list_brands", args: {} }],
      structured: {
        tables: [{ title: "Brands Directory", columns: ["Brand", "Industry", "Contact", "Campaigns", "Budget", "Paid"], rows }],
        links: [{ label: "View Campaigns", href: "/admin/campaigns" }],
      },
      proposedAction: null,
    };
  }

  // 7. LEADS & CREATOR APPLICATIONS
  if (/\b(lead|leads|enquiry|enquiries|inquiry|inquiries|inbound|application|applications|applicant|applicants)\b/.test(q)) {
    const [leads, apps] = await Promise.all([listLeads(), listCreatorApplications()]);
    const tables: DbAnalystStructured["tables"] = [];
    if (!/\b(application|applicant)\b/.test(q) || /\blead|enquiry|inbound\b/.test(q)) {
      tables.push({
        title: `Inbound Brand Leads (${leads.length})`,
        columns: ["Company", "Contact", "Budget (INR)", "Timeline", "Status"],
        rows: leads.slice(0, 15).map((l) => ({
          Company: l.company || l.name,
          Contact: l.email,
          "Budget (INR)": l.budget_inr || "—",
          Timeline: l.timeline || "—",
          Status: l.status,
        })),
      });
    }
    if (/\b(application|applications|applicant|applicants|inbound|lead)\b/.test(q)) {
      tables.push({
        title: `Creator Applications (${apps.length})`,
        columns: ["Name", "Handle", "City", "IG Reach", "ER %", "Rate", "Status"],
        rows: apps.slice(0, 15).map((a) => ({
          Name: a.full_name,
          Handle: a.instagram_handle,
          City: a.city,
          "IG Reach": formatCompactCount(a.instagram_followers),
          "ER %": `${a.avg_engagement_rate}%`,
          Rate: formatINR(a.rate_per_post),
          Status: a.status,
        })),
      });
    }
    const newLeads = leads.filter((l) => l.status === "new").length;
    const newApps = apps.filter((a) => a.status === "new" || a.status === "shortlisted").length;
    return {
      text: `**Inbound Pipeline:**\n- **Brand Leads:** ${leads.length} total (${newLeads} new)\n- **Creator Applications:** ${apps.length} total (${newApps} new/shortlisted)\n\n*Sources cited: \`leads\`, \`creator_applications\`.*`,
      toolsUsed: [{ name: "list_leads", args: {} }, { name: "list_creator_applications", args: {} }],
      structured: { tables, links: [{ label: "Open Leads & Applications", href: "/admin/leads" }] },
      proposedAction: null,
    };
  }

  // 8. AUDIT LOGS & OVERRIDES
  if (/\b(audit|audit log|activity|recent activity|override|overrides|log|logs)\b/.test(q)) {
    const logs = await listAuditLogs({ limit: 25 });
    const filtered = /\boverride\b/.test(q)
      ? logs.filter((l) => JSON.stringify(l.diff).includes("override_unapproved\":true"))
      : logs;
    return {
      text: `Showing **${filtered.length}** ${/\boverride\b/.test(q) ? "payment override " : "recent "}audit log event(s) from \`audit_logs\`.\n\n*Sources cited: \`audit_logs\` (ordered by created_at DESC, limit=25).*`,
      toolsUsed: [{ name: "list_audit_logs", args: { limit: 25 } }],
      structured: {
        tables: [
          {
            title: "Audit Trail",
            columns: ["Timestamp", "Actor", "Action", "Entity"],
            rows: filtered.slice(0, 15).map((l) => ({
              Timestamp: formatDateTimeIN(l.created_at),
              Actor: l.actor_email,
              Action: l.action,
              Entity: l.entity,
            })),
          },
        ],
        links: [{ label: "Full Audit Log", href: "/admin/settings" }],
      },
      proposedAction: null,
    };
  }

  // 9. PAYMENTS & SETTLEMENTS (Dynamic current month / last month / specific month / UPI vs Bank)
  if (/\b(paid|payment|payments|payout|payouts|spend|spent|settlement|settlements|upi|neft|bank|cost per visit)\b/.test(q)) {
    const payments = await listPayments();
    const reqMonth = detectRequestedMonth(q);
    const methodFilter = /\bupi\b/.test(q) ? "upi" : /\b(bank|neft|imps)\b/.test(q) ? "bank" : "";

    const scoped = payments.filter((p) => {
      if (methodFilter && p.method !== methodFilter) return false;
      if (reqMonth && !(p.paid_at || p.due_date).startsWith(reqMonth.ym)) return false;
      return true;
    });

    const paidAll = payments.filter((p) => p.status === "paid");
    const pendingAll = payments.filter((p) => p.status === "pending" || p.status === "scheduled");
    const nowYm = new Date().toISOString().slice(0, 7);
    const curMonthPaid = paidAll.filter((p) => (p.paid_at || "").startsWith(nowYm));

    const totalPaid = paidAll.reduce((s, p) => s + p.amount, 0);
    const totalPending = pendingAll.reduce((s, p) => s + p.amount, 0);
    const curMonthTotal = curMonthPaid.reduce((s, p) => s + p.amount, 0);

    const byMonth = new Map<string, number>();
    paidAll.forEach((p) => {
      const m = (p.paid_at || p.due_date).slice(0, 7);
      byMonth.set(m, (byMonth.get(m) || 0) + p.amount);
    });

    const cMap = new Map(campaigns.map((c) => [c.id, c.title]));
    const iMap = new Map(influencers.map((i) => [i.id, i.profile.full_name]));

    const tables: DbAnalystStructured["tables"] = [
      {
        title: "INR Settlement Snapshot",
        columns: ["Metric", "Count", "Amount (INR)"],
        rows: [
          ...(reqMonth
            ? [
                {
                  Metric: `Paid in ${reqMonth.label}`,
                  Count: scoped.filter((p) => p.status === "paid").length,
                  "Amount (INR)": formatINR(
                    scoped.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0)
                  ),
                },
              ]
            : [
                {
                  Metric: `Paid in ${nowYm} (Current Month)`,
                  Count: curMonthPaid.length,
                  "Amount (INR)": formatINR(curMonthTotal),
                },
              ]),
          { Metric: "All-Time Settled", Count: paidAll.length, "Amount (INR)": formatINR(totalPaid) },
          { Metric: "Pending / Scheduled", Count: pendingAll.length, "Amount (INR)": formatINR(totalPending) },
        ],
      },
    ];

    if (reqMonth || methodFilter || /\bpending\b/.test(q)) {
      const detailRows = (/\bpending\b/.test(q) && !reqMonth ? pendingAll : scoped).slice(0, 12);
      if (detailRows.length > 0) {
        tables.push({
          title: `Matching Payment Entries (${detailRows.length})`,
          columns: ["Creator", "Campaign", "Type", "Status", "Method", "Amount"],
          rows: detailRows.map((p) => ({
            Creator: iMap.get(p.influencer_id) || "—",
            Campaign: cMap.get(p.campaign_id) || "—",
            Type: p.type,
            Status: p.status,
            Method: p.method ? p.method.toUpperCase() : "—",
            Amount: formatINR(p.amount),
          })),
        });
      }
    }

    const paidLine = reqMonth
      ? `**${reqMonth.label} paid:** ${formatINR(scoped.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0))} across ${scoped.filter((p) => p.status === "paid").length} payout(s).`
      : `**${nowYm} (current month) paid:** ${formatINR(curMonthTotal)} across ${curMonthPaid.length} payout(s).`;

    return {
      text:
        `**INR Settlement Summary${methodFilter ? ` (${methodFilter.toUpperCase()} only)` : ""}:**\n` +
        `- ${paidLine}\n` +
        `- **All-time settled:** ${formatINR(totalPaid)} (${paidAll.length} payouts)\n` +
        `- **Pending / scheduled:** ${formatINR(totalPending)} (${pendingAll.length} payouts)\n\n` +
        `*Sources cited: \`payments\` (filters: month=${reqMonth?.ym || "all"}, method=${methodFilter || "all"}).*`,
      toolsUsed: [{ name: "list_payments", args: { month: reqMonth?.ym, method: methodFilter || undefined } }],
      structured: {
        tables,
        chart: {
          title: "Paid Settlements by Month (INR)",
          xKey: "month",
          yKey: "paid",
          data: Array.from(byMonth.entries())
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([month, paid]) => ({ month, paid })),
        },
        links: [
          { label: "Open Payments Ledger", href: "/admin/payments" },
          { label: "Financial Report", href: "/admin/reports" },
        ],
      },
      proposedAction: null,
    };
  }

  // 10. PROOF REVIEWS & VISIT COMPLIANCE
  if (/\b(proof|proofs|review|reviews|pending review|needs changes|compliance|visit|visits)\b/.test(q) && !/\b(risk|over budget)\b/.test(q)) {
    const [visits, proofs, stats] = await Promise.all([
      listVisits(),
      listAllProofs(),
      getVisitCompletionStatsView(),
    ]);
    const cMap = new Map(campaigns.map((c) => [c.id, c.title]));
    const iMap = new Map(influencers.map((i) => [i.id, i.profile.full_name]));
    const submitted = visits.filter((v) => v.status === "submitted");
    const needsChanges = visits.filter((v) => v.status === "needs_changes");
    const approved = visits.filter((v) => v.status === "approved");
    const today = new Date().toISOString().slice(0, 10);
    const overdue = visits.filter(
      (v) => (v.status === "pending" || v.status === "needs_changes") && v.scheduled_date < today
    );

    const queue = [...submitted, ...needsChanges];
    return {
      text:
        `**Visits & Proof Review Status:**\n` +
        `- **Total visits:** ${visits.length} (**${approved.length}** approved, **${submitted.length}** awaiting review, **${needsChanges.length}** needs changes, **${overdue.length}** overdue)\n` +
        `- **Total uploaded proof files:** ${proofs.length}\n\n` +
        `*Sources cited: \`campaign_visits\`, \`visit_proofs\`, \`visit_completion_stats\`.*`,
      toolsUsed: [
        { name: "list_pending_reviews", args: {} },
        { name: "get_visit_compliance", args: {} },
      ],
      structured: {
        tables: [
          ...(queue.length
            ? [
                {
                  title: `Review Queue (${queue.length})`,
                  columns: ["Creator", "Campaign", "Visit", "Status", "Scheduled"],
                  rows: queue.slice(0, 12).map((v) => ({
                    Creator: iMap.get(v.influencer_id) || "—",
                    Campaign: cMap.get(v.campaign_id) || "—",
                    Visit: v.title,
                    Status: v.status,
                    Scheduled: formatDateIN(v.scheduled_date),
                  })),
                },
              ]
            : []),
          {
            title: "Compliance by Campaign",
            columns: ["Campaign", "Approved", "Submitted", "Overdue", "Completion %"],
            rows: stats.map((s) => ({
              Campaign: s.campaign_title,
              Approved: `${s.approved_visits}/${s.total_visits}`,
              Submitted: s.submitted_visits,
              Overdue: s.overdue_visits,
              "Completion %": `${s.completion_rate}%`,
            })),
          },
        ],
        chart: {
          title: "Visit Completion Rate by Campaign (%)",
          xKey: "campaign",
          yKey: "rate",
          data: stats.map((s) => ({
            campaign: s.campaign_title.slice(0, 14),
            rate: s.completion_rate,
          })),
        },
        links: [{ label: `Open Proof Reviews (${submitted.length})`, href: "/admin/reviews" }],
      },
      proposedAction: null,
    };
  }

  // 11. INFLUENCERS / CREATORS LIST, FILTER & RECOMMENDATIONS (matches ANY city/niche/language in DB!)
  if (
    /\b(suggest|recommend|influencer|influencers|creator|creators|roster|engagement|followers|cheapest|rate)\b/.test(
      q
    ) ||
    liveCities.some((c) => escapeWordCheck(q, c)) ||
    liveNiches.some((n) => q.includes(n.toLowerCase()))
  ) {
    const cityHits = liveCities.filter((c) => escapeWordCheck(q, c));
    const nicheHits = liveNiches.filter((n) =>
      n
        .toLowerCase()
        .split(/[\s&]+/)
        .filter((w) => w.length >= 4)
        .some((w) => escapeWordCheck(q, w))
    );
    const langHits = liveLanguages.filter((l) => escapeWordCheck(q, l));
    const statusFilter = /\bpaused\b/.test(q)
      ? "paused"
      : /\bblocked\b/.test(q)
        ? "blocked"
        : /\ball\b/.test(q)
          ? ""
          : "active";

    let matches = influencers.filter((inf) => {
      if (statusFilter && inf.status !== statusFilter) return false;
      if (cityHits.length > 0 && !cityHits.includes(inf.city)) return false;
      if (nicheHits.length > 0 && !inf.niche.some((n) => nicheHits.includes(n))) return false;
      if (langHits.length > 0 && !inf.language.some((l) => langHits.includes(l))) return false;
      return true;
    });

    const relaxedNote =
      matches.length === 0 && (cityHits.length > 0 || nicheHits.length > 0)
        ? `\n*No exact match found for that combined filter in your database; showing 0 matching rows.*`
        : "";

    const earnings = await getInfluencerEarningsView();
    const eMap = new Map(earnings.map((e) => [e.influencer_id, e]));

    if (/\b(follower|reach|biggest)\b/.test(q)) {
      matches = [...matches].sort((a, b) => b.followers_instagram - a.followers_instagram);
    } else if (/\b(earn|earned|earning|earnings|paid)\b/.test(q)) {
      matches = [...matches].sort(
        (a, b) => (eMap.get(b.id)?.earned || 0) - (eMap.get(a.id)?.earned || 0)
      );
    } else if (/\b(cheap|lowest rate|budget)\b/.test(q)) {
      matches = [...matches].sort(
        (a, b) => (a.rate_card?.post_inr || 0) - (b.rate_card?.post_inr || 0)
      );
    } else if (/\blow engagement\b/.test(q)) {
      matches = [...matches].sort((a, b) => a.avg_engagement_rate - b.avg_engagement_rate);
    } else {
      matches = [...matches].sort((a, b) => b.avg_engagement_rate - a.avg_engagement_rate);
    }

    const shown = matches.slice(0, 10);
    return {
      text:
        `Found **${matches.length}** creator(s) in your database` +
        `${cityHits.length ? ` in **${cityHits.join(", ")}**` : ""}` +
        `${nicheHits.length ? ` covering **${nicheHits.join(", ")}**` : ""}` +
        `${langHits.length ? ` speaking **${langHits.join(", ")}**` : ""}` +
        `${statusFilter ? ` (status: \`${statusFilter}\`)` : ""}.` +
        `${relaxedNote}\n\n*Sources cited: \`influencers\`, \`profiles\`, \`influencer_earnings\`.*`,
      toolsUsed: [
        {
          name: "list_influencers",
          args: { cities: cityHits, niches: nicheHits, languages: langHits, status: statusFilter || "all" },
        },
      ],
      structured: {
        tables: shown.length
          ? [
              {
                title: `Matching Creators (${shown.length} of ${matches.length})`,
                columns: ["Creator", "Handle", "City", "IG Reach", "ER %", "Post Rate", "Committed"],
                rows: shown.map((i) => ({
                  Creator: i.profile.full_name,
                  Handle: i.handle_instagram,
                  City: i.city,
                  "IG Reach": formatCompactCount(i.followers_instagram),
                  "ER %": `${i.avg_engagement_rate}%`,
                  "Post Rate": formatINR(i.rate_card?.post_inr || 0),
                  Committed: formatINR(eMap.get(i.id)?.earned || 0),
                })),
              },
            ]
          : undefined,
        links: shown.slice(0, 4).map((i) => ({
          label: i.profile.full_name,
          href: `/admin/influencers/${i.id}`,
        })),
      },
      proposedAction: null,
    };
  }

  // 12. PUBLIC SITE CONTENT SEARCH
  if (/\b(site content|website|case study|case studies|services|hero|contact info)\b/.test(q)) {
    const site = await getSiteContent();
    return {
      text:
        `**Public Website Content (\`site_content\`):**\n` +
        `- **Hero Headline:** "${site.hero.headline}"\n` +
        `- **Published Services:** ${site.services.length} · **Case Studies:** ${site.caseStudies.length}\n` +
        `- **Contact Desk:** ${site.contact.email} · ${site.contact.phone}\n\n` +
        `*Sources cited: \`site_content\` (key=site_config).*`,
      toolsUsed: [{ name: "search_site_content", args: { query: message } }],
      structured: {
        tables: [
          {
            title: "Published Case Studies",
            columns: ["Brand", "Category", "City", "Headline Metric"],
            rows: site.caseStudies.map((c) => ({
              Brand: c.brand,
              Category: c.category,
              City: c.city,
              "Headline Metric": `${c.headlineMetric} (${c.headlineLabel})`,
            })),
          },
        ],
        links: [{ label: "Edit Site Content", href: "/admin/content" }],
      },
      proposedAction: null,
    };
  }

  // 13. EXECUTIVE KPI, CAMPAIGNS & RISKS SNAPSHOT (DEFAULT FOR DB QUERIES)
  const [dash, financials] = await Promise.all([
    getAdminDashboardData(),
    getCampaignFinancialsView(),
  ]);
  const statusFilter = /\bactive\b/.test(q)
    ? "active"
    : /\bdraft\b/.test(q)
      ? "draft"
      : /\bcompleted\b/.test(q)
        ? "completed"
        : /\bcancelled\b/.test(q)
          ? "cancelled"
          : "";
  const shownFin = statusFilter
    ? financials.filter((f) => f.status === statusFilter)
    : financials;

  const overBudgetList =
    dash.alerts.overBudgetCampaigns.length > 0
      ? dash.alerts.overBudgetCampaigns
          .map(
            (c) =>
              `- **Over-Budget Risk:** ${c.title} (${c.brand_name}) — committed ${formatINR(c.committed)} vs budget ${formatINR(c.total_budget)}`
          )
          .join("\n")
      : "- No over-budget campaigns detected.";

  return {
    text:
      `**Executive Database Snapshot:**\n` +
      `- **Active Campaigns:** ${dash.kpis.activeCampaigns} of ${dash.kpis.totalCampaigns} · **Active Creators:** ${dash.kpis.activeInfluencers} of ${dash.kpis.totalInfluencers}\n` +
      `- **Total Budget:** ${formatINR(dash.kpis.totalBudget)} · **Committed:** ${formatINR(dash.kpis.totalCommitted)} · **Paid:** ${formatINR(dash.kpis.totalSpent)} · **Pending:** ${formatINR(dash.kpis.pendingPaymentsTotal)}\n` +
      `- **Visit Compliance:** ${dash.kpis.approvedVisits}/${dash.kpis.totalVisits} approved (${dash.kpis.visitCompletionRate}%)\n\n` +
      `**Flagged Operational Risks:**\n` +
      `${overBudgetList}\n` +
      `- **Overdue Visits:** ${dash.alerts.overdueVisitsCount}\n` +
      `- **Proofs Awaiting Review:** ${dash.kpis.proofsAwaitingReview}\n\n` +
      `*Sources cited: \`campaign_financials\`, \`visit_completion_stats\`, \`payments\`, \`campaign_visits\`${statusFilter ? ` (status=${statusFilter})` : ""}.*`,
    toolsUsed: [
      { name: "get_kpis", args: {} },
      { name: "query_data", args: { view: "campaign_financials", status: statusFilter || "all" } },
    ],
    structured: {
      tables: [
        {
          title: `Campaigns${statusFilter ? ` (${statusFilter})` : ""} (${shownFin.length})`,
          columns: ["Campaign", "Brand", "Budget", "Committed", "Paid", "Status"],
          rows: shownFin.map((f) => ({
            Campaign: f.title,
            Brand: f.brand_name,
            Budget: formatINR(f.total_budget),
            Committed: formatINR(f.committed) + (f.is_over_budget ? " (OVER)" : ""),
            Paid: formatINR(f.paid),
            Status: f.status,
          })),
        },
      ],
      chart: {
        title: "Committed Fees by Campaign (INR)",
        xKey: "title",
        yKey: "committed",
        data: shownFin.map((f) => ({
          title: f.brand_name,
          committed: f.committed,
        })),
      },
      links: [
        ...dash.alerts.overBudgetCampaigns.map((c) => ({
          label: `Over-Budget: ${c.brand_name}`,
          href: `/admin/campaigns/${c.campaign_id}`,
        })),
        { label: `Review Queue (${dash.kpis.proofsAwaitingReview})`, href: "/admin/reviews" },
      ],
    },
    proposedAction: null,
  };
}
