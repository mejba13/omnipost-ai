import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Schema = typeof schema;
export type Database = ReturnType<typeof createDb>;

/** Create a Drizzle client bound to a Postgres connection string. */
export function createDb(connectionString: string) {
  const client = postgres(connectionString, { prepare: false });
  return drizzle(client, { schema, casing: "snake_case" });
}

let _db: Database | undefined;

/** Lazy, process-wide client using DATABASE_URL. */
export function getDb(): Database {
  if (!_db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set.");
    _db = createDb(url);
  }
  return _db;
}
