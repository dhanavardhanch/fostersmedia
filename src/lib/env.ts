function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const v = value.trim().toLowerCase();
  return (
    v === "" ||
    v.includes("your-project-ref") ||
    v.startsWith("your_") ||
    v.startsWith("replace_with_")
  );
}

export function isSupabaseConfigured(): boolean {
  if (process.env.FOSTERS_LOCAL_MODE === "true") {
    return false;
  }
  return (
    !isPlaceholder(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    !isPlaceholder(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return (
    isSupabaseConfigured() &&
    !isPlaceholder(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function getAiConfig(): {
  configured: boolean;
  apiKey: string;
  baseURL: string;
  model: string;
  providerLabel: string;
} {
  const customKey = !isPlaceholder(process.env.AI_API_KEY)
    ? process.env.AI_API_KEY!.trim()
    : "";
  const xaiKey = !isPlaceholder(process.env.XAI_API_KEY)
    ? process.env.XAI_API_KEY!.trim()
    : "";
  const apiKey = customKey || xaiKey;
  const baseURL = (process.env.AI_BASE_URL?.trim() || "https://api.x.ai/v1").replace(/\/$/, "");
  const model =
    process.env.AI_MODEL?.trim() ||
    process.env.XAI_MODEL?.trim() ||
    "grok-3-mini";

  let providerLabel = "DB Analyst (Built-in)";
  if (apiKey) {
    if (baseURL.includes("groq.com")) providerLabel = "Groq + DB Tools";
    else if (baseURL.includes("generativelanguage.googleapis.com"))
      providerLabel = "Gemini + DB Tools";
    else if (baseURL.includes("openrouter.ai")) providerLabel = "OpenRouter + DB Tools";
    else if (baseURL.includes("api.x.ai")) providerLabel = "xAI Grok + DB Tools";
    else providerLabel = "LLM + DB Tools";
  }

  return {
    configured: Boolean(apiKey),
    apiKey,
    baseURL,
    model,
    providerLabel,
  };
}

export function isXaiConfigured(): boolean {
  return getAiConfig().configured;
}

export function isResendConfigured(): boolean {
  return !isPlaceholder(process.env.RESEND_API_KEY);
}

export function getXaiModel(): string {
  return getAiConfig().model;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

export function getEmailFrom(): string {
  return process.env.EMAIL_FROM?.trim() || "Fosters Media <noreply@fostersmedia.in>";
}
