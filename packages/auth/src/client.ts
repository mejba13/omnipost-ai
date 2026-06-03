import { createAuthClient } from "better-auth/react";

/**
 * Browser auth client (PRD §10.2). Each app instantiates it; the default
 * same-origin baseURL works for both `app` and `admin`.
 */
export function createOmniAuthClient(baseURL?: string) {
  return createAuthClient({ baseURL });
}

export type OmniAuthClient = ReturnType<typeof createOmniAuthClient>;
