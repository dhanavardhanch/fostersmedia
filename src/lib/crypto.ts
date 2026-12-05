import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getKeyBuffer(): Buffer {
  const raw =
    process.env.ENCRYPTION_KEY ||
    "replace_with_64_char_hex_encryption_key_for_production_payouts_00";
  // Derive deterministic 32-byte key from env value
  return crypto.createHash("sha256").update(raw, "utf8").digest();
}

/**
 * Encrypts sensitive payout fields (bank account numbers, PAN) using AES-256-GCM.
 * Output format: v1:<iv_base64>:<tag_base64>:<ciphertext_base64>
 */
export function encryptSensitive(plaintext: string): string {
  if (!plaintext) return "";
  const key = getKeyBuffer();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptSensitive(payload: string | null | undefined): string {
  if (!payload) return "";
  if (!payload.startsWith("v1:")) {
    // Graceful fallback if legacy plaintext encountered
    return payload;
  }
  const parts = payload.split(":");
  if (parts.length !== 4) return "";
  try {
    const key = getKeyBuffer();
    const iv = Buffer.from(parts[1], "base64");
    const tag = Buffer.from(parts[2], "base64");
    const ciphertext = Buffer.from(parts[3], "base64");
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}
