import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * AES-256-GCM encryption for OAuth tokens stored at rest (FR-02, PRD §17).
 *
 * Blob layout (base64): [12-byte IV][16-byte auth tag][ciphertext].
 * The key is a 32-byte value, base64-encoded, from TOKEN_ENCRYPTION_KEY.
 */

const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;

/** Decode + validate the 32-byte key. Pass explicitly in tests; defaults to env. */
export function loadEncryptionKey(
  raw: string | undefined = process.env.TOKEN_ENCRYPTION_KEY,
): Buffer {
  if (!raw) {
    throw new Error("TOKEN_ENCRYPTION_KEY is not set (32-byte base64 key required).");
  }
  const key = Buffer.from(raw, "base64");
  if (key.length !== KEY_BYTES) {
    throw new Error(`TOKEN_ENCRYPTION_KEY must decode to ${KEY_BYTES} bytes, got ${key.length}.`);
  }
  return key;
}

/** Generate a fresh base64-encoded 32-byte key (for `.env` provisioning / tests). */
export function generateEncryptionKey(): string {
  return randomBytes(KEY_BYTES).toString("base64");
}

export function encrypt(plaintext: string, key: Buffer = loadEncryptionKey()): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ciphertext]).toString("base64");
}

export function decrypt(blob: string, key: Buffer = loadEncryptionKey()): string {
  const buf = Buffer.from(blob, "base64");
  const iv = buf.subarray(0, IV_BYTES);
  const tag = buf.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const ciphertext = buf.subarray(IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

/** OAuth token bundle persisted in `social_accounts.encrypted_tokens`. */
export interface OAuthTokenBundle {
  accessToken: string;
  refreshToken?: string;
  /** Unix epoch ms when the access token expires, if known. */
  expiresAt?: number;
  scope?: string;
}

export function encryptTokens(tokens: OAuthTokenBundle, key?: Buffer): string {
  return encrypt(JSON.stringify(tokens), key);
}

export function decryptTokens(blob: string, key?: Buffer): OAuthTokenBundle {
  return JSON.parse(decrypt(blob, key)) as OAuthTokenBundle;
}
