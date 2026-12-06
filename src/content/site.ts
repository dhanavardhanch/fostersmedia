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
    eyebrow: "REAL VISITS · PHOTOS & INSTAGRAM STORIES",
    headline: "Influencers visit your space. Shoot stories. Post to Instagram.",
    subheadline:
      "We send hand-picked local creators to your cafes, stores, salons, and events to capture authentic photos, Stories, and Reels shared straight on Instagram.",
    primaryCta: "Start a campaign",
    secondaryCta: "Watch story reel",
    mascotCaption: "Real visits. Authentic Instagram buzz.",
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
      title: "Local Influencer Matching",
      summary:
        "We hand-pick neighbourhood creators whose style, feed aesthetic, and local Instagram followers naturally fit your cafe, store, or brand.",
      deliverables: [
        "City & neighbourhood creator shortlists",
        "Authentic feed & aesthetic check",
        "Clear fee & visit brief upfront",
      ],
      typicalTimeline: "Fast turnaround",
    },
    {
      number: "02",
      slug: "store-visit-campaigns",
      title: "Scheduled Venue Visits",
      summary:
        "Smooth, organised creator drop-ins for cafes, restaurants, boutiques, salons, and gyms—spaced out so your space feels genuinely buzzing.",
      deliverables: [
        "Slot booking per outlet or location",
        "Creator arrival & hospitality guidelines",
        "Dedicated Campaign PIN access",
      ],
      typicalTimeline: "Flexible slots",
    },
    {
      number: "03",
      slug: "always-on-retainers",
      title: "Instagram Photos, Stories & Reels",
      summary:
        "Every visiting influencer captures natural on-the-spot photos, tagged Instagram Stories, location stickers, and vertical Reels shared with their audience.",
      deliverables: [
        "Tagged Instagram Stories & location pin",
        "Candid photos & photo-dump frames",
        "Natural vertical Instagram Reels",
      ],
      typicalTimeline: "Ongoing",
    },
    {
      number: "04",
      slug: "regional-vernacular-scale",
      title: "Pop-Ups & Launch Events",
      summary:
        "Fill opening days, menu tastings, and weekend pop-ups with lively local creators posting live Stories together straight from your event.",
      deliverables: [
        "Curated creator guest lists",
        "Live evening Instagram Story coverage",
        "Hindi, English & regional language creators",
      ],
      typicalTimeline: "Event-ready",
    },
    {
      number: "05",
      slug: "proof-audits-settlement",
      title: "Story Proof & Clean Payouts",
      summary:
        "Creators upload their visit photos and live Instagram Story screenshots right from their phone. Once verified, payouts go out smoothly with zero chasing.",
      deliverables: [
        "Live Story & photo proof queue",
        "Single producer approval workflow",
        "Direct UPI & bank creator payouts",
      ],
      typicalTimeline: "Continuous",
    },
  ],
  caseStudies: [
    {
      slug: "kora-roasters-monsoon-bar",
      brand: "Kora Roasters",
      title: "Weekend Cafe Visits & Pour-Over IG Stories",
      category: "Cafe & Coffee Visit",
      city: "Mumbai · Pune",
      year: "2026",
      headlineMetric: "4.9x",
      headlineLabel: "Walk-in lift",
      summary:
        "Local coffee lovers dropped into Kora's cafes to try the new seasonal pour-over, snap table photos, and share live tagged Instagram Stories.",
      challenge:
        "Paid ads rarely get people to walk into a neighbourhood cafe. Kora wanted real locals actually visiting, tasting the menu, and posting it naturally on Instagram.",
      approach: [
        "Matched local food and lifestyle creators who already hang out near each cafe.",
        "Scheduled relaxed weekend drop-ins so fresh Stories kept showing up organically.",
        "Collected every bar-counter photo, pour clip, and tagged Instagram Story screenshot in our proof queue.",
      ],
      results: [
        { label: "Verified Visits Completed", value: "42 / 42" },
        { label: "Organic Reach", value: "3.4M" },
        { label: "Average Engagement Rate", value: "5.8%" },
        { label: "Campaign Budget (INR)", value: "₹12,50,000" },
      ],
      deliverables: [
        "In-person cafe tasting visits",
        "Tagged Instagram Stories with location pin",
        "Candid table photos & short Reels",
      ],
      quote: {
        text: "Creators actually turned up excited, took gorgeous photos right at the counter, and our weekend crowd immediately asked about the drinks they saw on Instagram.",
        author: "Rhea Kulkarni",
        role: "Head of Brand, Kora Roasters",
      },
    },
    {
      slug: "vana-botanics-winter-serum",
      brand: "Vana Botanics",
      title: "Skincare Trial Visits & Honest Morning Stories",
      category: "Beauty & Wellness",
      city: "Bengaluru · Delhi NCR · Hyderabad",
      year: "2026",
      headlineMetric: "11.2M",
      headlineLabel: "Impressions",
      summary:
        "Everyday beauty creators visited stockist counters to try textures in person, shoot candid sunlit photos, and share real first-impression Instagram Stories.",
      challenge:
        "Shoppers scroll straight past polished studio skincare ads. Vana wanted relatable real-skin photos and casual Stories followers trust like a friend.",
      approach: [
        "Invited creators to drop by in-person try-on booths and pick shades/formulas naturally.",
        "Asked for unedited phone-shot Stories showing texture notes and honest reactions.",
        "Kept all tagged Story screenshots and visit proofs organised in one portal.",
      ],
      results: [
        { label: "Verified Impressions", value: "11.2M" },
        { label: "Direct-to-Cart Clicks", value: "84,600" },
        { label: "New-to-Brand Orders", value: "6,420" },
        { label: "Return on Spend", value: "4.4x" },
      ],
      deliverables: [
        "In-store counter trial visits",
        "Natural morning Instagram Story sequences",
        "Tagged handle & product link stickers",
      ],
    },
    {
      slug: "daksh-watch-co-heritage-drop",
      brand: "Daksh Studio",
      title: "Boutique Try-On Visits & Launch Day Stories",
      category: "Fashion & Retail Store",
      city: "Delhi NCR · Mumbai · Bengaluru",
      year: "2025",
      headlineMetric: "72 hrs",
      headlineLabel: "Launch buzz",
      summary:
        "Style creators walked into the flagship boutique ahead of the weekend drop—filming rack picks, mirror try-ons, and close-up product Stories straight to Instagram.",
      challenge:
        "Online catalog grids don't show the vibe of a real store. The team wanted stylish local visitors filming the space and tagging the store location on Instagram.",
      approach: [
        "Hand-picked fashion and lifestyle creators matching the store's clean aesthetic.",
        "Booked calm afternoon store slots for unhurried browsing, photos, and Stories.",
        "Timed all creator Stories around the weekend launch to spark real walk-in curiosity.",
      ],
      results: [
        { label: "Waitlist Signups", value: "4,180" },
        { label: "Edition Sell-Through", value: "100% in 72h" },
        { label: "Avg. Creator Engagement", value: "6.4%" },
        { label: "Campaign Spend (INR)", value: "₹18,00,000" },
      ],
      deliverables: [
        "Scheduled in-store browsing visits",
        "Mirror try-on & shelf detail Stories",
        "Store location tag & launch Reel",
      ],
    },
    {
      slug: "mitti-kitchen-festive-table",
      brand: "Mitti Kitchen",
      title: "Dinner Table Visits & Evening Menu Reels",
      category: "Dining & Hospitality",
      city: "Chennai · Kochi · Hyderabad · Pune",
      year: "2025",
      headlineMetric: "3.8x",
      headlineLabel: "Table bookings",
      summary:
        "Food creators and friends gathered for evening tasting dinners—capturing warm candlelit dishes, toasts, and shareable Instagram photo dumps.",
      challenge:
        "Nothing fills dinner tables faster than seeing real people enjoying a great meal there the night before.",
      approach: [
        "Hosted local foodies and regional creators filming in Tamil, Malayalam, Telugu, and English.",
        "Focused on natural table shots, candid laughter, and honest dish callouts—zero stiff scripts.",
        "Verified every visit photo and live Instagram Story screenshot before releasing payouts.",
      ],
      results: [
        { label: "Pre-Order Growth", value: "3.8x YoY" },
        { label: "Saves & Shares", value: "148K" },
        { label: "Proof Compliance", value: "98.4%" },
        { label: "Campaign Spend (INR)", value: "₹9,20,000" },
      ],
      deliverables: [
        "Hosted evening dining visits",
        "Dish photo dumps & tagged IG Stories",
        "Warm atmosphere Instagram Reels",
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
      "Every single creator showed up with taste, framed real moments worth watching, and turned a quiet launch into something people talked about all weekend.",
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

const CASE_PHOTO_BY_INDEX = [
  "/images/work-coffee.jpg",
  "/images/work-skincare.jpg",
  "/images/work-boutique.jpg",
  "/images/work-dining.jpg",
  "/images/work-event.jpg",
];

/** Maps each lookbook story slug to its authentic influencer-visit photograph. */
export function getCaseStudyPhoto(slug: string, index = 0): string {
  const s = slug.toLowerCase();
  if (s.includes("kora") || s.includes("coffee") || s.includes("bar")) return "/images/work-coffee.jpg";
  if (s.includes("vana") || s.includes("serum") || s.includes("skin")) return "/images/work-skincare.jpg";
  if (s.includes("daksh") || s.includes("watch") || s.includes("boutique")) return "/images/work-boutique.jpg";
  if (s.includes("mitti") || s.includes("stoneware") || s.includes("table")) return "/images/work-dining.jpg";
  return CASE_PHOTO_BY_INDEX[index % CASE_PHOTO_BY_INDEX.length];
}

const LEGACY_HERO_HEADLINES = new Set([
  "We put your product in the hands of people their audience already trusts.",
]);

export function getEditorialHero(hero: SiteContentConfig["hero"]): SiteContentConfig["hero"] {
  if (!LEGACY_HERO_HEADLINES.has(hero.headline.trim())) return hero;
  return {
    ...hero,
    eyebrow: DEFAULT_SITE_CONTENT.hero.eyebrow,
    headline: DEFAULT_SITE_CONTENT.hero.headline,
    subheadline: DEFAULT_SITE_CONTENT.hero.subheadline,
    secondaryCta: DEFAULT_SITE_CONTENT.hero.secondaryCta,
  };
}

const LEGACY_SERVICE_TITLES = new Set([
  "Creator Casting & Contracting",
  "Store & Event Visit Campaigns",
  "Always-On Creator Retainers",
  "Regional & Vernacular Scale",
  "Proof Audits & INR Settlement",
]);

export function getEditorialService(service: ServiceItem): ServiceItem {
  if (!LEGACY_SERVICE_TITLES.has(service.title.trim())) return service;
  const fresh = DEFAULT_SITE_CONTENT.services.find((s) => s.slug === service.slug);
  return fresh ?? service;
}

const LEGACY_SEEDED_TITLES = new Set([
  "42 Verified Cafe Visits Across Mumbai & Pune in 18 Days",
  "Ingredient-First Skincare Launch with 26 Dermat & Clean Beauty Voices",
  "Selling Out a 500-Piece Mechanical Edition Without Paid Meta Ads",
  "Regional Culinary Creators Driving Festive Pre-Orders in 6 Cities",
  "Single-Estate Monsoon Pour-Over Launch",
  "Morning Rituals for Clean Barrier Skincare",
  "Private Boutique Previews for Collectors",
  "Handcrafted Stoneware & Festive Tablescapes",
]);

/**
 * Replaces earlier placeholder seed titles with real-world Instagram visit copy,
 * while preserving any custom copy saved via Admin -> Site Content.
 */
export function getEditorialCaseStudy(study: CaseStudy): CaseStudy {
  if (!LEGACY_SEEDED_TITLES.has(study.title.trim())) return study;
  const freshDefault = DEFAULT_SITE_CONTENT.caseStudies.find((c) => c.slug === study.slug);
  if (!freshDefault) return study;
  return {
    ...study,
    brand: freshDefault.brand,
    category: freshDefault.category,
    city: freshDefault.city,
    title: freshDefault.title,
    summary: freshDefault.summary,
    challenge: freshDefault.challenge,
    approach: freshDefault.approach,
    deliverables: freshDefault.deliverables,
  };
}

const LEGACY_QUOTE =
  "Most agencies send a spreadsheet of links two weeks too late. Fosters ran 42 store visits across Mumbai and Pune with proof photos verified the same evening—and zero budget overrun.";

export function getEditorialTestimonialQuote(quote: string): string {
  return quote.trim() === LEGACY_QUOTE ? DEFAULT_SITE_CONTENT.testimonial.quote : quote;
}
