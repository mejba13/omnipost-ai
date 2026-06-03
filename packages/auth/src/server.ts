import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, account, session, user, verification } from "@omnipost/db";

/**
 * Better Auth server (PRD §21 Q3, FR-01). Email/password + password reset +
 * social OAuth (Google/GitHub), backed by our Drizzle/Postgres schema. The
 * `role` field gates the admin dashboard (FR-13).
 *
 * Constructed lazily via {@link getAuth} so `next build` / typecheck never
 * require a live DATABASE_URL — the DB is only touched at request time.
 */

function buildSocialProviders(): NonNullable<BetterAuthOptions["socialProviders"]> {
  const providers: NonNullable<BetterAuthOptions["socialProviders"]> = {};
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    providers.github = {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    };
  }
  return providers;
}

function createAuth() {
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    emailAndPassword: {
      enabled: true,
      // Phase 1 logs the reset link; wire Resend/email in a later phase (FR-01).
      sendResetPassword: async ({ user: u, url }) => {
        console.log(`[auth] password reset for ${u.email}: ${url}`);
      },
    },
    socialProviders: buildSocialProviders(),
    user: {
      additionalFields: {
        // `input: false` => clients cannot set these at signup; server-controlled.
        role: { type: "string", required: false, input: false, defaultValue: "user" },
        planId: { type: "string", required: false, input: false },
      },
    },
  });
}

let _auth: ReturnType<typeof createAuth> | undefined;

/** Memoized Better Auth instance. */
export function getAuth() {
  return (_auth ??= createAuth());
}

export type Auth = ReturnType<typeof createAuth>;
export type Session = Auth["$Infer"]["Session"];
