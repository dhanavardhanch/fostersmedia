import type OpenAI from "openai";
import {
  getAdminDashboardData,
  getCampaignById,
  getCampaignFinancialsView,
  getInfluencerById,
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
import { formatINR } from "@/lib/utils";
import type { CampaignStatus, InfluencerStatus, PaymentStatus, ProposedAction } from "@/types/database";

export function buildSystemPrompt(adminName: string, adminEmail: string): string {
  const today = new Date().toISOString().slice(0, 10);
  return `You are Fosters Intelligence, the internal operations AI assistant for Fosters Media (an Indian creator & influencer campaign agency).
Current user: ${adminName} (${adminEmail}), Role: admin.
Current date: ${today}.

PRODUCT & GLOSSARY:
- Currency: Indian Rupees (INR, formatted ₹12,50,000).
- Visits (campaign_visits): Scheduled on-ground store/event visits or routine check-ins assigned to an influencer.
- Proofs (visit_proofs): At least 3 photos, live story screenshots, or MP4 clips plus a mandatory "what_was_kept_in_story" note submitted per visit.
- Settlement (payments): Manual UPI/bank/other payouts (advance, milestone, final, bonus). Marking a non-advance payment as paid requires approved visits unless overridden and audit-logged.

DATABASE SCHEMA & WHITELISTED VIEWS:
- Tables: profiles, influencers, brands, campaigns, campaign_influencers, campaign_visits, visit_proofs, payments, leads, creator_applications, site_content, audit_logs, notifications.
- Analytical views: campaign_financials, influencer_earnings, visit_completion_stats.

STRICT RULES (MUST ALWAYS FOLLOW):
1. **DATABASE-ONLY SCOPE**: You ONLY answer questions about the Fosters Media database and operational data returned by your tools. If the user asks about general knowledge, trivia, coding, news, weather, jokes, or anything outside this database, politely refuse in two sentences and list what database topics you can answer (campaigns, brands, influencers, visits, proof reviews, INR payments, leads, creator applications, audit logs, site content).
2. **READ-ONLY DEFAULT**: NEVER claim to have modified data directly. For drafting a new campaign or payment, call propose_draft_campaign or propose_payment_draft so the admin gets a confirmation card.
3. **ZERO HALLUCINATION**: ALWAYS call the provided read-only tools before answering. NEVER invent, guess, or extrapolate numbers not returned by tools. If data is missing or a table is empty, say so explicitly.
4. **CITE SOURCES**: End every analytical answer citing the exact tables/views and filters used (e.g., "Sources cited: payments (status=paid), campaign_financials").
5. **PROTECT SECRETS**: NEVER reveal or attempt to output encrypted bank account numbers, PANs, passwords, API keys, or creator Campaign PINs.
6. Keep answers crisp, factual, and formatted in Indian Rupees (INR).`;
}

export const GROK_TOOL_DEFINITIONS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_kpis",
      description: "Fetch executive dashboard KPIs, operational alerts, overdue visits, and over-budget campaigns.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "list_influencers",
      description: "List influencers with optional city, niche, status, or search filters.",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string" },
          niche: { type: "string" },
          status: { type: "string", enum: ["active", "paused", "blocked"] },
          search: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_influencer",
      description: "Get complete profile, assignments, visits, and earnings for one influencer by UUID.",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_campaigns",
      description: "List campaigns with brand names, financials, and optional status or search filter.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["draft", "active", "completed", "cancelled"] },
          search: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_campaign_financials",
      description: "Fetch budget, committed fees, paid amount, pending amount, remaining budget, and over-budget flag for a campaign.",
      parameters: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_payments",
      description: "List INR payments filtered by status, campaign_id, or month (YYYY-MM).",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["scheduled", "pending", "paid", "failed"] },
          campaign_id: { type: "string" },
          month: { type: "string", description: "Optional YYYY-MM filter" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_pending_reviews",
      description: "List submitted visits awaiting proof review and visits marked needs_changes.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_visit_compliance",
      description: "Get visit completion and overdue visit compliance stats by campaign.",
      parameters: {
        type: "object",
        properties: { campaign_id: { type: "string" } },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "run_report",
      description: "Run one of the 4 structured reports: campaign_performance, influencer_performance, financial_settlement, or visit_compliance.",
      parameters: {
        type: "object",
        properties: {
          name: {
            type: "string",
            enum: [
              "campaign_performance",
              "influencer_performance",
              "financial_settlement",
              "visit_compliance",
            ],
          },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "search_site_content",
      description: "Search public website copy, services, case studies, and agency contact details.",
      parameters: {
        type: "object",
        properties: { query: { type: "string" } },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_data",
      description: "Run a safe, parameterized read-only SELECT on a whitelisted analytical view (max 100 rows).",
      parameters: {
        type: "object",
        properties: {
          view: {
            type: "string",
            enum: ["campaign_financials", "influencer_earnings", "visit_completion_stats"],
          },
          status: { type: "string" },
          city: { type: "string" },
          limit: { type: "number" },
        },
        required: ["view"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_db_summary",
      description: "Get live row counts across every table in the Fosters Media database.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "list_brands",
      description: "List all client brands with contacts, industries, campaign counts, and spend.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "list_leads",
      description: "List inbound brand campaign enquiries from the leads table.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["new", "contacted", "qualified", "converted", "archived"] },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_creator_applications",
      description: "List inbound creator roster applications from creator_applications.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["new", "reviewing", "shortlisted", "converted", "rejected"] },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_audit_logs",
      description: "List recent immutable admin/creator audit log entries.",
      parameters: {
        type: "object",
        properties: { limit: { type: "number" } },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "propose_draft_campaign",
      description: "Create a confirmation card proposing a new draft campaign (does not write until admin clicks confirm).",
      parameters: {
        type: "object",
        properties: {
          brand_name: { type: "string" },
          title: { type: "string" },
          total_budget: { type: "number" },
          start_date: { type: "string" },
          end_date: { type: "string" },
          objective: { type: "string" },
        },
        required: ["brand_name", "title", "total_budget"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "propose_payment_draft",
      description: "Create a confirmation card proposing a new pending payment draft (does not write until admin clicks confirm).",
      parameters: {
        type: "object",
        properties: {
          campaign_id: { type: "string" },
          influencer_id: { type: "string" },
          amount: { type: "number" },
          type: { type: "string", enum: ["advance", "milestone", "final", "bonus"] },
          due_date: { type: "string" },
          notes: { type: "string" },
        },
        required: ["campaign_id", "influencer_id", "amount"],
      },
    },
  },
];

export interface ToolExecutionOutput {
  data: unknown;
  proposedAction?: ProposedAction;
  sourceCitation: string;
}

export async function executeAiTool(
  name: string,
  args: Record<string, unknown>
): Promise<ToolExecutionOutput> {
  switch (name) {
    case "get_kpis": {
      const dash = await getAdminDashboardData();
      return {
        data: { kpis: dash.kpis, alerts: dash.alerts },
        sourceCitation: "campaign_financials, influencer_earnings, visit_completion_stats, payments",
      };
    }

    case "list_influencers": {
      const list = await listInfluencers({
        city: typeof args.city === "string" ? args.city : undefined,
        niche: typeof args.niche === "string" ? args.niche : undefined,
        status: (args.status as InfluencerStatus) || undefined,
        search: typeof args.search === "string" ? args.search : undefined,
      });
      return {
        data: list.slice(0, 25).map((i) => ({
          id: i.id,
          name: i.profile.full_name,
          handle: i.handle_instagram,
          city: i.city,
          niche: i.niche,
          followers_ig: i.followers_instagram,
          engagement_rate: i.avg_engagement_rate,
          rate_per_post_inr: i.rate_card?.post_inr || 0,
          status: i.status,
        })),
        sourceCitation: `influencers + profiles (filters: ${JSON.stringify(args)})`,
      };
    }

    case "get_influencer": {
      const id = String(args.id || "");
      const inf = await getInfluencerById(id);
      if (!inf) return { data: { error: "Influencer not found" }, sourceCitation: "influencers" };
      const [assignments, visits, payments] = await Promise.all([
        listCampaignAssignments(undefined, id),
        listVisits({ influencer_id: id }),
        listPayments({ influencer_id: id }),
      ]);
      return {
        data: {
          influencer: {
            id: inf.id,
            name: inf.profile.full_name,
            handle: inf.handle_instagram,
            city: inf.city,
            niche: inf.niche,
            followers_ig: inf.followers_instagram,
            engagement_rate: inf.avg_engagement_rate,
          },
          assignmentsCount: assignments.length,
          totalVisits: visits.length,
          approvedVisits: visits.filter((v) => v.status === "approved").length,
          paidInr: payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0),
          pendingInr: payments
            .filter((p) => p.status === "pending" || p.status === "scheduled")
            .reduce((s, p) => s + p.amount, 0),
        },
        sourceCitation: `influencers (id=${id}), campaign_influencers, campaign_visits, payments`,
      };
    }

    case "list_campaigns": {
      const [campaigns, financials, stats] = await Promise.all([
        listCampaigns({
          status: (args.status as CampaignStatus) || undefined,
          search: typeof args.search === "string" ? args.search : undefined,
        }),
        getCampaignFinancialsView(),
        getVisitCompletionStatsView(),
      ]);
      const fMap = new Map(financials.map((f) => [f.campaign_id, f]));
      const sMap = new Map(stats.map((s) => [s.campaign_id, s]));
      return {
        data: campaigns.map((c) => ({
          id: c.id,
          title: c.title,
          brand: c.brand.name,
          status: c.status,
          total_budget: c.total_budget,
          committed: fMap.get(c.id)?.committed || 0,
          paid: fMap.get(c.id)?.paid || 0,
          is_over_budget: fMap.get(c.id)?.is_over_budget || false,
          completion_rate: sMap.get(c.id)?.completion_rate || 0,
        })),
        sourceCitation: `campaigns, campaign_financials, visit_completion_stats (filters: ${JSON.stringify(args)})`,
      };
    }

    case "get_campaign_financials": {
      const id = String(args.id || "");
      const [camp, financials, stats] = await Promise.all([
        getCampaignById(id),
        getCampaignFinancialsView(),
        getVisitCompletionStatsView(),
      ]);
      const fin = financials.find((f) => f.campaign_id === id);
      const st = stats.find((s) => s.campaign_id === id);
      return {
        data: camp ? { campaign: camp.title, brand: camp.brand.name, financials: fin, visits: st } : { error: "Not found" },
        sourceCitation: `campaign_financials, visit_completion_stats (campaign_id=${id})`,
      };
    }

    case "list_payments": {
      const [payments, campaigns, influencers] = await Promise.all([
        listPayments({
          status: (args.status as PaymentStatus) || undefined,
          campaign_id: typeof args.campaign_id === "string" ? args.campaign_id : undefined,
        }),
        listCampaigns(),
        listInfluencers(),
      ]);
      const monthFilter = typeof args.month === "string" ? args.month : "";
      const filtered = monthFilter
        ? payments.filter((p) => (p.paid_at || p.due_date).startsWith(monthFilter))
        : payments;
      const cMap = new Map(campaigns.map((c) => [c.id, c.title]));
      const iMap = new Map(influencers.map((i) => [i.id, i.profile.full_name]));
      return {
        data: {
          count: filtered.length,
          total_inr: filtered.reduce((s, p) => s + p.amount, 0),
          rows: filtered.slice(0, 30).map((p) => ({
            id: p.id,
            campaign: cMap.get(p.campaign_id) || p.campaign_id,
            creator: iMap.get(p.influencer_id) || p.influencer_id,
            amount: p.amount,
            type: p.type,
            status: p.status,
            date: p.paid_at || p.due_date,
            reference_no: p.reference_no,
          })),
        },
        sourceCitation: `payments (filters: ${JSON.stringify(args)})`,
      };
    }

    case "list_pending_reviews": {
      const [visits, campaigns, influencers] = await Promise.all([
        listVisits(),
        listCampaigns(),
        listInfluencers(),
      ]);
      const cMap = new Map(campaigns.map((c) => [c.id, c.title]));
      const iMap = new Map(influencers.map((i) => [i.id, i.profile.full_name]));
      const relevant = visits.filter(
        (v) => v.status === "submitted" || v.status === "needs_changes"
      );
      return {
        data: relevant.map((v) => ({
          id: v.id,
          campaign_id: v.campaign_id,
          campaign: cMap.get(v.campaign_id),
          creator: iMap.get(v.influencer_id),
          title: v.title,
          status: v.status,
          scheduled_date: v.scheduled_date,
          review_note: v.review_note,
        })),
        sourceCitation: "campaign_visits (status IN submitted, needs_changes)",
      };
    }

    case "get_visit_compliance": {
      const stats = await getVisitCompletionStatsView();
      const cid = typeof args.campaign_id === "string" ? args.campaign_id : "";
      return {
        data: cid ? stats.filter((s) => s.campaign_id === cid) : stats,
        sourceCitation: `visit_completion_stats${cid ? ` (campaign_id=${cid})` : ""}`,
      };
    }

    case "run_report": {
      const reportName = String(args.name || "campaign_performance");
      if (reportName === "influencer_performance") {
        return {
          data: await getInfluencerEarningsView(),
          sourceCitation: "influencer_earnings",
        };
      }
      if (reportName === "visit_compliance") {
        return {
          data: await getVisitCompletionStatsView(),
          sourceCitation: "visit_completion_stats",
        };
      }
      if (reportName === "financial_settlement") {
        return {
          data: (await listPayments()).slice(0, 30),
          sourceCitation: "payments",
        };
      }
      return {
        data: await getCampaignFinancialsView(),
        sourceCitation: "campaign_financials",
      };
    }

    case "search_site_content": {
      const site = await getSiteContent();
      const q = String(args.query || "").toLowerCase();
      return {
        data: {
          hero: site.hero,
          matchingServices: site.services.filter(
            (s) => !q || s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q)
          ),
          matchingCases: site.caseStudies.filter(
            (c) => !q || c.brand.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)
          ),
        },
        sourceCitation: `site_content (query="${q}")`,
      };
    }

    case "query_data": {
      const view = String(args.view || "");
      const limit = Math.min(Math.max(Number(args.limit) || 25, 1), 100);
      if (view === "campaign_financials") {
        let rows = await getCampaignFinancialsView();
        if (typeof args.status === "string" && args.status) {
          rows = rows.filter((r) => r.status === args.status);
        }
        return {
          data: rows.slice(0, limit),
          sourceCitation: `view:campaign_financials (limit=${limit})`,
        };
      }
      if (view === "influencer_earnings") {
        let rows = await getInfluencerEarningsView();
        if (typeof args.city === "string" && args.city) {
          rows = rows.filter((r) => r.city.toLowerCase() === String(args.city).toLowerCase());
        }
        return {
          data: rows.slice(0, limit),
          sourceCitation: `view:influencer_earnings (limit=${limit})`,
        };
      }
      if (view === "visit_completion_stats") {
        let rows = await getVisitCompletionStatsView();
        if (typeof args.status === "string" && args.status) {
          rows = rows.filter((r) => r.campaign_status === args.status);
        }
        return {
          data: rows.slice(0, limit),
          sourceCitation: `view:visit_completion_stats (limit=${limit})`,
        };
      }
      return {
        data: { error: `View "${view}" is not whitelisted.` },
        sourceCitation: "query_data (rejected non-whitelisted view)",
      };
    }

    case "get_db_summary": {
      const [brands, campaigns, influencers, assignments, visits, proofs, payments, leads, apps, audits] =
        await Promise.all([
          listBrands(),
          listCampaigns(),
          listInfluencers(),
          listCampaignAssignments(),
          listVisits(),
          listAllProofs(),
          listPayments(),
          listLeads(),
          listCreatorApplications(),
          listAuditLogs({ limit: 300 }),
        ]);
      return {
        data: {
          brands: brands.length,
          campaigns: campaigns.length,
          influencers: influencers.length,
          campaign_influencers: assignments.length,
          campaign_visits: visits.length,
          visit_proofs: proofs.length,
          payments: payments.length,
          leads: leads.length,
          creator_applications: apps.length,
          audit_logs: audits.length,
        },
        sourceCitation: "all public tables (count summary)",
      };
    }

    case "list_brands": {
      const [brands, financials] = await Promise.all([listBrands(), getCampaignFinancialsView()]);
      return {
        data: brands.map((b) => {
          const bf = financials.filter((f) => f.brand_name === b.name);
          return {
            id: b.id,
            name: b.name,
            industry: b.industry,
            contact_name: b.contact_name,
            contact_email: b.contact_email,
            campaigns_count: bf.length,
            total_budget: bf.reduce((s, f) => s + f.total_budget, 0),
            total_paid: bf.reduce((s, f) => s + f.paid, 0),
          };
        }),
        sourceCitation: "brands, campaign_financials",
      };
    }

    case "list_leads": {
      const leads = await listLeads();
      const st = typeof args.status === "string" ? args.status : "";
      const rows = st ? leads.filter((l) => l.status === st) : leads;
      return {
        data: rows.slice(0, 30),
        sourceCitation: `leads${st ? ` (status=${st})` : ""}`,
      };
    }

    case "list_creator_applications": {
      const apps = await listCreatorApplications();
      const st = typeof args.status === "string" ? args.status : "";
      const rows = st ? apps.filter((a) => a.status === st) : apps;
      return {
        data: rows.slice(0, 30),
        sourceCitation: `creator_applications${st ? ` (status=${st})` : ""}`,
      };
    }

    case "list_audit_logs": {
      const limit = Math.min(Math.max(Number(args.limit) || 25, 1), 100);
      const rows = await listAuditLogs({ limit });
      return {
        data: rows,
        sourceCitation: `audit_logs (limit=${limit})`,
      };
    }

    case "propose_draft_campaign": {
      const brands = await listBrands();
      const brandName = String(args.brand_name || "New Brand");
      const matched = brands.find((b) => b.name.toLowerCase().includes(brandName.toLowerCase()));
      const budget = Number(args.total_budget) || 500000;
      const title = String(args.title || `${brandName} Creator Campaign`);
      const proposed: ProposedAction = {
        id: `act_${Date.now()}`,
        type: "create_draft_campaign",
        summary: `Create draft campaign "${title}" for ${matched?.name || brandName} with budget ${formatINR(budget)}`,
        payload: {
          brand_id: matched?.id || null,
          brand_name: matched?.name || brandName,
          title,
          total_budget: budget,
          start_date: String(args.start_date || "2027-01-15"),
          end_date: String(args.end_date || "2027-02-28"),
          objective: String(args.objective || "Verified creator campaign drafted via Grok Assistant."),
          status: "draft",
        },
      };
      return {
        data: { status: "proposed_for_confirmation", proposed },
        proposedAction: proposed,
        sourceCitation: "brands (read-only lookup) + proposed_action",
      };
    }

    case "propose_payment_draft": {
      const amount = Number(args.amount) || 25000;
      const proposed: ProposedAction = {
        id: `act_${Date.now()}`,
        type: "create_payment_draft",
        summary: `Add pending ${String(args.type || "milestone")} payment draft of ${formatINR(amount)}`,
        payload: {
          campaign_id: String(args.campaign_id),
          influencer_id: String(args.influencer_id),
          amount,
          type: String(args.type || "milestone"),
          due_date: String(args.due_date || "2026-12-25"),
          notes: String(args.notes || "Drafted via Grok Assistant"),
        },
      };
      return {
        data: { status: "proposed_for_confirmation", proposed },
        proposedAction: proposed,
        sourceCitation: "proposed_action (awaiting admin confirmation)",
      };
    }

    default:
      return {
        data: { error: `Unknown tool: ${name}` },
        sourceCitation: "none",
      };
  }
}
