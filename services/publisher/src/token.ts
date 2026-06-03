import type { OAuthTokenBundle } from "@omnipost/db";
import type { Platform } from "./provider";

/**
 * Per-platform OAuth token refresh (PRD §10.4). The worker calls
 * {@link refreshIfNeeded} before publishing; a platform-specific refresher
 * exchanges the refresh token when the access token is near expiry.
 *
 * v1 ships a no-op refresher (Postiz manages platform tokens). Native
 * integrations register a real refresher per platform here.
 */
export interface TokenRefresher {
  refresh(platform: Platform, tokens: OAuthTokenBundle): Promise<OAuthTokenBundle>;
}

/** Refresh ~60s before expiry. */
const SKEW_MS = 60_000;

export const noopRefresher: TokenRefresher = {
  async refresh(_platform, tokens) {
    return tokens;
  },
};

export interface RefreshResult {
  tokens: OAuthTokenBundle;
  refreshed: boolean;
}

export async function refreshIfNeeded(
  platform: Platform,
  tokens: OAuthTokenBundle,
  refresher: TokenRefresher = noopRefresher,
  now: number = Date.now(),
): Promise<RefreshResult> {
  const expiring = tokens.expiresAt != null && tokens.expiresAt - SKEW_MS <= now;
  if (!expiring || !tokens.refreshToken) return { tokens, refreshed: false };
  const next = await refresher.refresh(platform, tokens);
  return { tokens: next, refreshed: true };
}
