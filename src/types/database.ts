export type UserRole = "admin" | "influencer";
export type ProfileStatus = "active" | "invited" | "paused" | "blocked";
export type InfluencerStatus = "active" | "paused" | "blocked";
export type CampaignStatus = "draft" | "active" | "completed" | "cancelled";
export type AssignmentStatus = "invited" | "accepted" | "active" | "completed" | "dropped";
export type VisitStatus = "pending" | "submitted" | "approved" | "rejected" | "needs_changes";
export type ProofFileType = "photo" | "story_screenshot" | "video";
export type PaymentType = "advance" | "milestone" | "final" | "bonus";
export type PaymentStatus = "scheduled" | "pending" | "paid" | "failed";
export type PaymentMethod = "upi" | "bank" | "other";
export type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "archived";
export type ApplicationStatus = "new" | "reviewing" | "shortlisted" | "converted" | "rejected";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string;
  status: ProfileStatus;
  must_change_password: boolean;
  mfa_prompt_dismissed: boolean;
  session_version: number;
  created_at: string;
  updated_at: string;
}

export interface RateCard {
  post_inr?: number;
  reel_inr?: number;
  story_set_inr?: number;
  visit_package_inr?: number;
}

export interface Influencer {
  id: string;
  profile_id: string;
  handle_instagram: string;
  handle_youtube: string;
  handle_other: string;
  followers_instagram: number;
  followers_youtube: number;
  niche: string[];
  city: string;
  state: string;
  language: string[];
  avg_engagement_rate: number;
  rate_card: RateCard;
  bio: string;
  notes: string;
  status: InfluencerStatus;
  onboarding_source: string;
  created_at: string;
  updated_at: string;
}

export interface InfluencerWithProfile extends Influencer {
  profile: Profile;
}

export interface InfluencerPayoutDetails {
  id: string;
  influencer_id: string;
  account_holder: string;
  bank_name: string;
  account_number_encrypted: string;
  ifsc: string;
  upi_id: string;
  pan_encrypted: string;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Brand {
  id: string;
  name: string;
  contact_name: string;
  contact_email: string;
  industry: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Campaign {
  id: string;
  brand_id: string;
  title: string;
  slug: string;
  description: string;
  objective: string;
  deliverables_summary: string;
  start_date: string;
  end_date: string;
  total_budget: number;
  spent_budget: number;
  status: CampaignStatus;
  target_visits_total: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CampaignWithBrand extends Campaign {
  brand: Brand;
}

export interface CampaignInfluencer {
  id: string;
  campaign_id: string;
  influencer_id: string;
  agreed_fee: number;
  deliverables: string;
  status: AssignmentStatus;
  assigned_visits: number;
  access_pin_hash: string;
  access_pin_encrypted: string;
  access_pin_updated_at: string;
  created_at: string;
  updated_at: string;
}

export interface CampaignVisit {
  id: string;
  campaign_id: string;
  influencer_id: string;
  visit_number: number;
  title: string;
  scheduled_date: string;
  location: string;
  instructions: string;
  required_proofs: number;
  status: VisitStatus;
  reviewed_by: string | null;
  review_note: string;
  story_summary: string;
  caption: string;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface VisitProof {
  id: string;
  visit_id: string;
  influencer_id: string;
  file_path: string;
  file_type: ProofFileType;
  caption: string;
  what_was_kept_in_story: string;
  file_size: number;
  mime_type: string;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  campaign_id: string;
  influencer_id: string;
  visit_id: string | null;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  due_date: string;
  paid_at: string | null;
  method: PaymentMethod | null;
  reference_no: string;
  notes: string;
  override_unapproved: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  budget_inr: string;
  timeline: string;
  message: string;
  source: string;
  status: LeadStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CreatorApplication {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  instagram_handle: string;
  instagram_followers: number;
  youtube_handle: string;
  youtube_subscribers: number;
  niche: string[];
  city: string;
  state: string;
  language: string[];
  avg_engagement_rate: number;
  rate_per_post: number;
  portfolio_url: string;
  bio: string;
  status: ApplicationStatus;
  converted_influencer_id: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface SiteContentRecord {
  id: string;
  key: string;
  section: string;
  content: Record<string, unknown>;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_email: string;
  action: string;
  entity: string;
  entity_id: string;
  diff: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface AiConversation {
  id: string;
  user_id: string;
  title: string;
  model: string;
  created_at: string;
  updated_at: string;
}

export interface ProposedAction {
  id: string;
  type: "create_draft_campaign" | "create_payment_draft";
  summary: string;
  payload: Record<string, unknown>;
  executed?: boolean;
  executed_result?: string;
}

export interface AiMessage {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "tool";
  content: string;
  tool_calls: Array<{ name: string; args: Record<string, unknown>; summary?: string }>;
  proposed_action: ProposedAction | null;
  tokens_used: number;
  created_at: string;
  updated_at: string;
}

export interface AiUsageLog {
  id: string;
  user_id: string;
  model: string;
  prompt_tokens: number;
  completion_tokens: number;
  tools_used: string[];
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  link: string;
  read_at: string | null;
  email_sent: boolean;
  created_at: string;
  updated_at: string;
}

// Analytical View Types
export interface CampaignFinancials {
  campaign_id: string;
  title: string;
  slug: string;
  brand_name: string;
  status: CampaignStatus;
  start_date: string;
  end_date: string;
  total_budget: number;
  committed: number;
  paid: number;
  pending_amount: number;
  remaining: number;
  is_over_budget: boolean;
}

export interface InfluencerEarnings {
  influencer_id: string;
  full_name: string;
  email: string;
  handle_instagram: string;
  city: string;
  status: InfluencerStatus;
  earned: number;
  pending: number;
  paid: number;
}

export interface VisitCompletionStats {
  campaign_id: string;
  campaign_title: string;
  campaign_status: CampaignStatus;
  total_visits: number;
  approved_visits: number;
  submitted_visits: number;
  pending_visits: number;
  needs_changes_visits: number;
  rejected_visits: number;
  overdue_visits: number;
  completion_rate: number;
}
