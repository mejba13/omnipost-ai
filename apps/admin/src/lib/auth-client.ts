"use client";
import { createOmniAuthClient } from "@omnipost/auth/client";

export const authClient = createOmniAuthClient();
export const { signIn, signOut, useSession } = authClient;
