export interface SiteStat {
  label: string;
  value: string;
  footnote: string;
}

export interface ServiceItem {
  number: string;
  slug: string;
  title: string;
  summary: string;
  deliverables: string[];
  typicalTimeline: string;
}

export interface CaseStudy {
  slug: string;
  brand: string;
  title: string;
  category: string;
  city: string;
  year: string;
  headlineMetric: string;
  headlineLabel: string;
  summary: string;
  challenge: string;
  approach: string[];
  results: Array<{ label: string; value: string }>;
  deliverables: string[];
  quote?: { text: string; author: string; role: string };
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface FeaturedCreator {
  name: string;
  handle: string;
  city: string;
  niche: string;
  followers: string;
  engagement: string;
}

export interface SiteContentConfig {
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    mascotCaption: string;
  };
  stats: SiteStat[];
  services: ServiceItem[];
  caseStudies: CaseStudy[];
  process: ProcessStep[];
  featuredCreators: FeaturedCreator[];
  clientLogos: string[];
  testimonial: {
    quote: string;
    author: string;
    title: string;
    company: string;
  };
  closingCta: {
    eyebrow: string;
    headline: string;
    body: string;
    buttonLabel: string;
  };
  contact: {
    email: string;
    phone: string;
    offices: Array<{ city: string; address: string }>;
  };
}

/**
 * Editable default agency copy. All metrics are illustrative agency benchmarks
 * clearly marked editable via Admin -> Site Content (/admin/content).
 */
export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  hero: {
    eyebrow: "INDIA CREATOR CAMPAIGN HOUSE — MUMBAI & BENGALURU",
    headline: "We put your product in the hands of people their audience already trusts.",
    subheadline:
      "Fosters Media casts, contracts, verifies, and settles creator campaigns across 18 Indian cities—backed by mandatory proof audits for every store visit and story.",
    primaryCta: "Start a campaign",
    secondaryCta: "View selected work",
    mascotCaption: "Sharp instinct. Black-tie execution.",
  },
  stats: [
    { label: "Vetted Creators", value: "480+", footnote: "Editable benchmark" },
    { label: "Verified Monthly Reach", value: "68M+", footnote: "Editable benchmark" },
    { label: "Campaigns Delivered", value: "140+", footnote: "Editable benchmark" },
    { label: "Average Client ROI", value: "4.6x", footnote: "Editable benchmark" },
  ],
  services: [
    {
      number: "01",
      slug: "creator-casting",
      title: "Creator Casting & Contracting",
      summary:
        "Audience-audited shortlists built from real engagement curves—not vanity follower counts—paired with clear usage rights and deliverables.",
      deliverables: [
        "Audience & city-level demographic verification",
        "Rate negotiation and usage rights contracts",
        "Briefing packs and brand guardrails",
      ],
      typicalTimeline: "5–7 working days",
    },
    {
      number: "02",
      slug: "store-visit-campaigns",
      title: "Store & Event Visit Campaigns",
      summary:
        "Scheduled on-ground creator footfall for cafes, retail flagships, pop-ups, and hospitality launches—tracked visit by visit.",
      deliverables: [
        "Slot scheduling across multi-city outlets",
        "Mandatory 3-proof submission per visit",
        "Story retention notes and live verification queue",
      ],
      typicalTimeline: "2–6 weeks",
    },
    {
      number: "03",
      slug: "always-on-retainers",
      title: "Always-On Creator Retainers",
      summary:
        "Monthly cohorts of category specialists who keep your brand present in everyday conversations without feeling like an ad read.",
      deliverables: [
        "Rolling creator roster refresh every quarter",
        "Consistent Reels, Shorts, and Story cadence",
        "Monthly financial settlement and compliance packs",
      ],
      typicalTimeline: "3–12 month retainer",
    },
    {
      number: "04",
      slug: "regional-vernacular-scale",
      title: "Regional & Vernacular Scale",
      summary:
        "Hindi, Marathi, Tamil, Telugu, Kannada, Malayalam, and Bengali creators who convert Tier-1 and Tier-2 buyers in their own idiom.",
      deliverables: [
        "State-wise creator mapping across 18+ cities",
        "Native language script adaptation",
        "Regional offer code and footfall tracking",
      ],
      typicalTimeline: "3–8 weeks",
    },
    {
      number: "05",
      slug: "proof-audits-settlement",
      title: "Proof Audits & INR Settlement",
      summary:
        "Zero payment goes out before deliverables are verified. Every visit proof, story mention, and UPI/NEFT settlement sits in one audit trail.",
      deliverables: [
        "Line-item budget vs. committed tracking in INR",
        "Proof-gated payout releases with reference logs",
        "Exportable brand & finance settlement reports",
      ],
      typicalTimeline: "Continuous",
    },
  ],
  caseStudies: [
    {
      slug: "kora-roasters-monsoon-bar",
      brand: "Kora Roasters",
      title: "42 Verified Cafe Visits Across Mumbai & Pune in 18 Days",
      category: "Food & Specialty Coffee",
      city: "Mumbai · Pune",
      year: "2026",
      headlineMetric: "4.9x",
      headlineLabel: "Walk-in revenue lift vs. campaign spend",
      summary:
        "Launching Kora's single-estate Monsoon Pour-Over menu across six flagship cafes using hyper-local food and design creators.",
      challenge:
        "Previous ad spend brought one-off discount hunters who did not return. Kora needed neighbourhood regulars who cared about specialty brewing.",
      approach: [
        "Cast 14 specialty-coffee and architectural lifestyle creators within a 6 km radius of each cafe.",
        "Scheduled 3 staggered visits per creator so tasting notes appeared organically across three weekends.",
        "Enforced 3-proof verification (bar counter shot, pour-over reel frame, tagged story screenshot) before releasing milestone payouts.",
      ],
      results: [
        { label: "Verified Visits Completed", value: "42 / 42" },
        { label: "Organic Reach", value: "3.4M" },
        { label: "Average Engagement Rate", value: "5.8%" },
        { label: "Campaign Budget (INR)", value: "₹12,50,000" },
      ],
      deliverables: [
        "42 on-ground tasting visits",
        "28 Instagram Reels",
        "126 verified Story frames",
      ],
      quote: {
        text: "Every single creator turned up on time, shot clean frames, and we saw the Monsoon menu sell out by Sunday afternoon.",
        author: "Rhea Kulkarni",
        role: "Head of Brand, Kora Roasters",
      },
    },
    {
      slug: "vana-botanics-winter-serum",
      brand: "Vana Botanics",
      title: "Ingredient-First Skincare Launch with 26 Dermat & Clean Beauty Voices",
      category: "Skincare & Wellness",
      city: "Bengaluru · Delhi NCR · Hyderabad",
      year: "2026",
      headlineMetric: "11.2M",
      headlineLabel: "Verified organic impressions",
      summary:
        "A 30-day ingredient diary campaign proving barrier-repair results over unedited morning routines.",
      challenge:
        "Skincare shoppers tune out polished studio commercials. Vana needed verifiable 14-day routine check-ins from sceptical reviewers.",
      approach: [
        "Structured two-stage check-in deliverables: Day-1 texture test and Day-14 skin diary.",
        "Paired bilingual creators in English, Hindi, and Kannada to reach metro and regional shoppers simultaneously.",
        "Tracked every story link sticker and coupon code inside Fosters' compliance queue.",
      ],
      results: [
        { label: "Verified Impressions", value: "11.2M" },
        { label: "Direct-to-Cart Clicks", value: "84,600" },
        { label: "New-to-Brand Orders", value: "6,420" },
        { label: "Return on Spend", value: "4.4x" },
      ],
      deliverables: [
        "26 unboxing & Day-14 routine Reels",
        "104 story review sequences",
        "Paid whitelisting rights for 90 days",
      ],
    },
    {
      slug: "daksh-watch-co-heritage-drop",
      brand: "Daksh Watch Co.",
      title: "Selling Out a 500-Piece Mechanical Edition Without Paid Meta Ads",
      category: "Luxury & Horology",
      city: "Delhi NCR · Mumbai · Jaipur",
      year: "2025",
      headlineMetric: "72 hrs",
      headlineLabel: "Full allocation sold out",
      summary:
        "Intimate boutique previews for collectors, menswear editors, and industrial designers ahead of the numbered dial release.",
      challenge:
        "At ₹48,000 per timepiece, impulse ads do not convert. Daksh needed credibility among discerning collectors.",
      approach: [
        "Curated 9 horology, bespoke tailoring, and design voices—zero mass lifestyle accounts.",
        "Hosted private 45-minute boutique appointments with macro movement photography and wrist-roll stories.",
        "Coordinated embargo lift at 11:00 IST on drop morning.",
      ],
      results: [
        { label: "Waitlist Signups", value: "4,180" },
        { label: "Edition Sell-Through", value: "100% in 72h" },
        { label: "Avg. Creator Engagement", value: "6.4%" },
        { label: "Campaign Spend (INR)", value: "₹18,00,000" },
      ],
      deliverables: [
        "9 private boutique sessions",
        "9 YouTube Shorts + 18 Reels",
        "Embargo-timed launch stories",
      ],
    },
    {
      slug: "mitti-kitchen-festive-table",
      brand: "Mitti Kitchen",
      title: "Regional Culinary Creators Driving Festive Pre-Orders in 6 Cities",
      category: "Artisanal Home & Dining",
      city: "Chennai · Kochi · Kolkata · Pune",
      year: "2025",
      headlineMetric: "3.8x",
      headlineLabel: "Festive hamper pre-order growth",
      summary:
        "Vernacular home-chef tablescapes showcasing handcrafted stoneware across four regional languages.",
      challenge:
        "Stoneware feels abstract in catalog photos. Buyers needed to see real festive meals plated and served at home.",
      approach: [
        "Partnered with 18 regional home chefs filming in Tamil, Malayalam, Bengali, and Marathi.",
        "Shipped numbered dinner sets 10 days ahead with recipe pairing notes instead of rigid scripts.",
        "Audited every story tag and link placement before releasing final settlements.",
      ],
      results: [
        { label: "Pre-Order Growth", value: "3.8x YoY" },
        { label: "Saves & Shares", value: "148K" },
        { label: "Proof Compliance", value: "98.4%" },
        { label: "Campaign Spend (INR)", value: "₹9,20,000" },
      ],
      deliverables: [
        "18 regional recipe Reels",
        "54 story plating sequences",
        "Festive lookbook stills",
      ],
    },
  ],
  process: [
    {
      number: "01",
      title: "Brief & Audience Casting",
      description:
        "You send the product, cities, and commercial goal. Within five days we deliver a vetted shortlist with engagement curves, audience city splits, and exact INR fees.",
    },
    {
      number: "02",
      title: "Contracting & Visit Schedule",
      description:
        "Every creator receives a structured digital brief, deliverables count, visit dates, locations, and agreed milestone payouts inside their Fosters portal.",
    },
    {
      number: "03",
      title: "Verified Visits & 3-Proof Audit",
      description:
        "Creators upload at least three photos or story screenshots plus a written story log per visit. Our producers inspect every submission before approving.",
    },
    {
      number: "04",
      title: "Clean INR Settlement & Reporting",
      description:
        "Approved visits unlock scheduled UPI or bank payouts with reference tracking, giving your finance team a single reconciliation ledger.",
    },
  ],
  featuredCreators: [
    {
      name: "Meera Deshmukh",
      handle: "@meerabrews",
      city: "Mumbai",
      niche: "Specialty Coffee & Dining",
      followers: "142K",
      engagement: "5.4%",
    },
    {
      name: "Kabir Malhotra",
      handle: "@kabironwrist",
      city: "New Delhi",
      niche: "Horology & Menswear",
      followers: "218K",
      engagement: "4.8%",
    },
    {
      name: "Ananya Nair",
      handle: "@ananyaskinnotes",
      city: "Bengaluru",
      niche: "Skincare & Rituals",
      followers: "186K",
      engagement: "6.1%",
    },
    {
      name: "Rohan Chatterjee",
      handle: "@calcuttaplate",
      city: "Kolkata",
      niche: "Regional Culinary",
      followers: "94K",
      engagement: "7.2%",
    },
  ],
  clientLogos: [
    "KORA ROASTERS",
    "VANA BOTANICS",
    "DAKSH WATCH CO.",
    "MITTI KITCHEN",
    "SOLIS EYEWEAR",
    "ARANYA TEA HOUSE",
    "NOOR ATELIER",
    "VERVE MOBILITY",
  ],
  testimonial: {
    quote:
      "Most agencies send a spreadsheet of links two weeks too late. Fosters ran 42 store visits across Mumbai and Pune with proof photos verified the same evening—and zero budget overrun.",
    author: "Rhea Kulkarni",
    title: "Head of Brand",
    company: "Kora Roasters",
  },
  closingCta: {
    eyebrow: "START A BRIEF",
    headline: "Tell us what you are launching. We will build the roster.",
    body: "Share your target cities, launch window, and INR budget range. A senior producer responds within one working day.",
    buttonLabel: "Start a campaign",
  },
  contact: {
    email: "briefs@fostersmedia.in",
    phone: "+91 22 4890 3140",
    offices: [
      {
        city: "Mumbai",
        address: "Unit 402, Kala Ghoda Chambers, Fort, Mumbai 400001",
      },
      {
        city: "Bengaluru",
        address: "12th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560038",
      },
    ],
  },
};
