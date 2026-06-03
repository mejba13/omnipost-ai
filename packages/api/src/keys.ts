import { createHash, randomBytes } from "node:crypto";

/**
 * Public API key generation + hashing (FR-12, PRD §17). The plaintext key is
 * shown to the user exactly once; only its SHA-256 hash and a display prefix
 * are persisted.
 */
const KEY_PREFIX = "op_live_";

export interface GeneratedApiKey {
  /** Full plaintext key — returned once, never stored. */
  key: string;
  /** Last 4 chars, shown in the dashboard for identification. */
  prefix: string;
  /** SHA-256 hex digest stored in api_keys.hashed_key. */
  hashedKey: string;
}

export function hashApiKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

export function generateApiKey(): GeneratedApiKey {
  const key = KEY_PREFIX + randomBytes(24).toString("hex");
  return { key, prefix: key.slice(-4), hashedKey: hashApiKey(key) };
}
