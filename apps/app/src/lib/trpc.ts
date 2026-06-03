"use client";
import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@omnipost/api";

/** Typed tRPC React hooks for the customer dashboard. */
export const trpc = createTRPCReact<AppRouter>();
