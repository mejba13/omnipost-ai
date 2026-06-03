import type { NextConfig } from "next";
import { join } from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Consume shared workspace packages as source (PRD §10.1).
  transpilePackages: ["@omnipost/ui", "@omnipost/auth", "@omnipost/db", "@omnipost/api"],
  // Keep server-only auth/db deps out of the webpack bundle (require() at runtime).
  serverExternalPackages: ["postgres", "better-auth", "kysely", "stripe"],
  // Standalone output for slim Docker images; trace from the monorepo root.
  output: "standalone",
  outputFileTracingRoot: join(import.meta.dirname, "../../"),
};

export default nextConfig;
