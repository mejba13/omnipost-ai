"use client";
import { createOmniAuthClient } from "@omnipost/auth/client";

/** Same-origin browser auth client for the customer dashboard. */
export const authClient = createOmniAuthClient();
export const { signIn, signUp, signOut, useSession } = authClient;
