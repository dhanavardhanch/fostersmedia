import type { UserRole } from "@/types/database";

export const SESSION_COOKIE_NAME = "fm_session";
export const SESSION_IDLE_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes

export interface SessionTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  /** For influencer sessions: campaign IDs unlocked via Email + Campaign PIN */
  allowedCampaignIds?: string[];
  /** Maps unlocked campaignId -> access_pin_updated_at so regenerating a PIN revokes old sessions */
  pinVersions?: Record<string, string>;
  sessionVersion: number;
  lastActiveAt: number;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.ENCRYPTION_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "fosters_media_dev_session_signing_secret_replace_in_prod"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function importHmacKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(payload: SessionTokenPayload): Promise<string> {
  const enc = new TextEncoder();
  const data = toBase64Url(enc.encode(JSON.stringify(payload)));
  const key = await importHmacKey();
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  const sig = toBase64Url(new Uint8Array(sigBuf));
  return `${data}.${sig}`;
}

export async function verifySessionToken(
  token: string | undefined
): Promise<SessionTokenPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  try {
    const enc = new TextEncoder();
    const key = await importHmacKey();
    const sigBytes = fromBase64Url(sig);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      enc.encode(data)
    );
    if (!valid) return null;
    const jsonStr = new TextDecoder().decode(fromBase64Url(data));
    const parsed = JSON.parse(jsonStr) as SessionTokenPayload;
    const now = Date.now();
    if (!parsed.exp || parsed.exp < now) return null;
    if (parsed.lastActiveAt && now - parsed.lastActiveAt > SESSION_IDLE_TIMEOUT_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}
