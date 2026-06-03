import { defineConfig } from "drizzle-kit";

/** Phase 1 fills in the schema files; this wires drizzle-kit to the Postgres URL. */
export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://localhost:5432/omnipost",
  },
  verbose: true,
  strict: true,
});
