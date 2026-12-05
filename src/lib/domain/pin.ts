import crypto from "crypto";
import { decryptSensitive, encryptSensitive } from "@/lib/crypto";

export const PIN_MIN_LENGTH = 4;
export const PIN_MAX_LENGTH = 8;

/**
 * Generates a cryptographically random 6-digit numeric campaign PIN.
 * Avoids any PINs already present in `excludePins` so multi-campaign influencers
 * receive distinct default PINs per campaign.
 */
export function generateCampaignPin(excludePins: Iterable<string> = []): string {
  const excluded = new Set(Array.from(excludePins).map((p) => p.trim()));
  for (let attempt = 0; attempt < 25; attempt++) {
    const num = crypto.randomInt(100000, 1000000);
    const pin = String(num);
    if (!excluded.has(pin)) return pin;
  }
  return String(crypto.randomInt(100000, 1000000));
}

export function normalizePin(input: string): string {
  return input.replace(/\s+/g, "").trim();
}

export function isValidCampaignPin(input: string): boolean {
  const clean = normalizePin(input);
  return /^\d{4,8}$/.test(clean);
}

/**
 * Hashes a campaign PIN using per-PIN random salt + scrypt (format: s1:<salt_hex>:<hash_hex>).
 */
export function hashCampaignPin(pin: string): string {
  const clean = normalizePin(pin);
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(clean, salt, 32).toString("hex");
  return `s1:${salt}:${derived}`;
}

/**
 * Timing-safe verification of a candidate PIN against a stored `s1:<salt>:<hash>` string.
 */
export function verifyCampaignPin(pin: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !storedHash.startsWith("s1:")) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  try {
    const derived = crypto.scryptSync(normalizePin(pin), salt, 32);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function createPinRecord(rawPin?: string, excludePins: Iterable<string> = []): {
  plainPin: string;
  access_pin_hash: string;
  access_pin_encrypted: string;
  access_pin_updated_at: string;
} {
  const candidate = rawPin ? normalizePin(rawPin) : "";
  const plainPin = candidate || generateCampaignPin(excludePins);
  if (!isValidCampaignPin(plainPin)) {
    throw new Error("Campaign PIN must be 4 to 8 numeric digits.");
  }
  return {
    plainPin,
    access_pin_hash: hashCampaignPin(plainPin),
    access_pin_encrypted: encryptSensitive(plainPin),
    access_pin_updated_at: new Date().toISOString(),
  };
}

export function revealEncryptedPin(encrypted: string | null | undefined): string {
  if (!encrypted) return "";
  return decryptSensitive(encrypted);
}
