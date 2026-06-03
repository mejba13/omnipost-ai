import "dotenv/config";
import { getDb } from "./client";
import { generateEncryptionKey, loadEncryptionKey } from "./crypto";
import { seedDatabase } from "./seed";

/** Runnable entrypoint for `pnpm --filter @omnipost/db db:seed` (and root `pnpm db:seed`). */
async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set. Start Postgres (docker compose up -d) and set .env.");
    process.exit(1);
  }

  let encryptionKey: Buffer;
  if (process.env.TOKEN_ENCRYPTION_KEY) {
    encryptionKey = loadEncryptionKey();
  } else {
    encryptionKey = loadEncryptionKey(generateEncryptionKey());
    console.warn(
      "⚠  TOKEN_ENCRYPTION_KEY not set — using an ephemeral key for demo tokens.\n" +
        "   Set a stable key in .env so connected-account tokens decrypt across runs.\n",
    );
  }

  console.log("Seeding demo data…\n");
  const s = await seedDatabase(getDb(), { encryptionKey });

  const line = "─".repeat(60);
  console.log(line);
  console.log("  OmniPost demo data seeded");
  console.log(line);
  console.log(`  Users           ${s.users}   (1 admin, 1 agency, 2 creators, 1 solopreneur)`);
  console.log(`  Subscriptions   ${s.subscriptions}   (active · trialing · past_due)`);
  console.log(
    `  Social accounts ${s.accounts}   across 9 platforms (incl. 1 expired, 1 disconnected)`,
  );
  console.log(`  Templates       ${s.templates}`);
  console.log(`  Sources         ${s.sources}   (YouTube · blog · PDF · podcast)`);
  console.log(`  Media assets    ${s.mediaAssets}`);
  console.log(`  Credit ledger   ${s.ledgerEntries} entries`);
  console.log(`  Feature flags   ${s.featureFlags}`);
  console.log(
    `  Posts           ${s.posts.total}   (` +
      `${s.posts.published} published · ${s.posts.scheduled} scheduled · ` +
      `${s.posts.draft} draft · ${s.posts.failed} failed) → ${s.postTargets} targets`,
  );
  console.log(line);
  console.log(`  Demo login password:  ${s.password}`);
  console.log("  Accounts:");
  for (const u of s.logins) {
    console.log(`    • ${u.email.padEnd(28)} ${u.role.padEnd(6)} ${u.plan}`);
  }
  console.log(line);
  console.log("  Active API keys (omnipost-api-key — shown once):");
  for (const k of s.apiKeys) {
    console.log(`    • ${k.owner.padEnd(6)} ${k.name.padEnd(20)} ${k.key}`);
  }
  console.log(line);
  console.log("  Dashboard: http://localhost:3000   Admin: http://localhost:3001\n");

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
