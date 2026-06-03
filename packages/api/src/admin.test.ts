import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as schema from "@omnipost/db";
import { generateEncryptionKey, getCreditBalance, type Database } from "@omnipost/db";
import { appRouter } from "./root";
import { createCallerFactory } from "./trpc";
import { createDirectContext } from "./context";
import { activateSubscription, creditsForPlan } from "./billing";

process.env.TOKEN_ENCRYPTION_KEY = generateEncryptionKey();
const migrationsFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "db", "drizzle");
const createCaller = createCallerFactory(appRouter);

const ADMIN = "admin_user";
const MEMBER = "member_user";
let client: PGlite;
let db: Database;

const adminCaller = () => createCaller(createDirectContext({ db, userId: ADMIN, role: "admin" }));
const memberCaller = () => createCaller(createDirectContext({ db, userId: MEMBER, role: "user" }));

beforeAll(async () => {
  client = new PGlite();
  const pg = drizzle(client, { schema, casing: "snake_case" });
  await migrate(pg, { migrationsFolder });
  await pg.insert(schema.user).values([
    { id: ADMIN, name: "Admin", email: "admin@test.io", role: "admin" },
    { id: MEMBER, name: "Member", email: "member@test.io" },
  ]);
  db = pg as unknown as Database;
});

afterAll(async () => {
  await client.close();
});

describe("admin router (FR-13)", () => {
  it("forbids non-admins", async () => {
    await expect(memberCaller().admin.overview()).rejects.toThrow(/FORBIDDEN/);
  });

  it("returns overview KPIs for admins", async () => {
    const o = await adminCaller().admin.overview();
    expect(o.users).toBe(2);
  });

  it("manages feature flags", async () => {
    await adminCaller().admin.featureFlags.set({ key: "agent.v2", enabled: true });
    const flags = await adminCaller().admin.featureFlags.list();
    expect(flags.find((f) => f.key === "agent.v2")?.enabled).toBe(true);
  });

  it("setRole writes an audit entry", async () => {
    await adminCaller().admin.users.setRole({ userId: MEMBER, role: "admin" });
    const log = await adminCaller().admin.audit();
    expect(log.some((a) => a.action === "user.setRole")).toBe(true);
    // restore
    await adminCaller().admin.users.setRole({ userId: MEMBER, role: "user" });
  });
});

describe("metered credits (FR-07/11)", () => {
  it("blocks image generation without credits, then meters it", async () => {
    await expect(memberCaller().media.generateImage({ prompt: "a logo" })).rejects.toThrow(
      /Insufficient credits/,
    );

    await adminCaller().admin.users.adjustCredits({ userId: MEMBER, delta: 10, reason: "grant" });
    const res = await memberCaller().media.generateImage({ prompt: "a logo" });
    expect(res.url).toMatch(/^https?:/);
    expect(res.creditsUsed).toBeGreaterThanOrEqual(1);
    expect(await getCreditBalance(db, MEMBER)).toBe(10 - res.creditsUsed);
  });
});

describe("billing (FR-11)", () => {
  it("maps plans to monthly credits", () => {
    expect(creditsForPlan("starter")).toBe(1250);
    expect(creditsForPlan("creator")).toBe(5000);
  });

  it("activateSubscription marks active + grants credits via the ledger", async () => {
    const before = await getCreditBalance(db, ADMIN);
    await activateSubscription(db, { userId: ADMIN, plan: "creator", stripeId: "sub_123" });
    const sub = await adminCaller().billing.subscription();
    expect(sub?.status).toBe("active");
    expect(await getCreditBalance(db, ADMIN)).toBe(before + 5000);
  });
});
