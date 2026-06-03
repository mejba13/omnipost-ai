import type { NextConfig } from "next";
import { join } from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@omnipost/ui", "@omnipost/auth", "@omnipost/db", "@omnipost/api"],
  serverExternalPackages: ["postgres", "better-auth", "kysely", "stripe"],
  output: "standalone",
  outputFileTracingRoot: join(import.meta.dirname, "../../"),
};

export default nextConfig;
