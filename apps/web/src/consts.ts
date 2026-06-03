/**
 * Marketing-site external links.
 *
 * The customer dashboard (apps/app) is a SEPARATE origin from this marketing
 * site. `PUBLIC_APP_URL` lets the auth CTAs resolve correctly per environment:
 *   - production:   https://my.omnipost.io  (the default below)
 *   - local/Docker: http://localhost:3000   (set PUBLIC_APP_URL in the env)
 *
 * Astro exposes any `PUBLIC_`-prefixed env var to both server build and client
 * islands (e.g. PricingTable), so these constants are safe to import anywhere.
 */
const APP_URL = (import.meta.env.PUBLIC_APP_URL ?? "https://my.omnipost.io").replace(/\/+$/, "");

export const SIGN_IN_URL = `${APP_URL}/sign-in`;
export const SIGN_UP_URL = `${APP_URL}/sign-up`;
