import {
  bigserial,
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import {
  mediaTypeEnum,
  planEnum,
  platformEnum,
  postStatusEnum,
  socialAccountStatusEnum,
  sourceTypeEnum,
  subscriptionStatusEnum,
  targetStatusEnum,
} from "./enums";

const userId = () =>
  text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });

/** PRD §12 `subscriptions` — Stripe subscription mirror (FR-11). */
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: userId().unique(),
  stripeId: text("stripe_id"),
  plan: planEnum("plan").notNull().default("starter"),
  status: subscriptionStatusEnum("status").notNull().default("trialing"),
  periodEnd: timestamp("period_end", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * PRD §12 `credit_ledger` — append-only. Every change is a new row carrying the
 * running `balance` after the change; balances are never mutated in place
 * (CLAUDE.md). `seq` gives a deterministic total order. See src/credits.ts.
 */
export const creditLedger = pgTable("credit_ledger", {
  id: uuid("id").primaryKey().defaultRandom(),
  seq: bigserial("seq", { mode: "number" }).notNull(),
  userId: userId(),
  delta: integer("delta").notNull(),
  reason: text("reason").notNull(),
  balance: integer("balance").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** PRD §12 `social_accounts` — OAuth tokens encrypted at rest (FR-02, PRD §17). */
export const socialAccounts = pgTable(
  "social_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: userId(),
    platform: platformEnum("platform").notNull(),
    externalId: text("external_id").notNull(),
    pageId: text("page_id"),
    displayName: text("display_name"),
    /** AES-256-GCM blob of { accessToken, refreshToken, expiresAt } — see src/crypto.ts. */
    encryptedTokens: text("encrypted_tokens").notNull(),
    status: socialAccountStatusEnum("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("social_accounts_user_platform_external").on(t.userId, t.platform, t.externalId)],
);

/** PRD §12 `posts` — one post fans out to many post_targets. */
export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: userId(),
  contentJson: jsonb("content_json").notNull(),
  status: postStatusEnum("status").notNull().default("draft"),
  scheduledTime: timestamp("scheduled_time", { withTimezone: true }),
  publishedUrl: text("published_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** PRD §12 `post_targets` — per-account publish target, each with its own status. */
export const postTargets = pgTable("post_targets", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id")
    .notNull()
    .references(() => posts.id, { onDelete: "cascade" }),
  accountId: uuid("account_id")
    .notNull()
    .references(() => socialAccounts.id, { onDelete: "cascade" }),
  platform: platformEnum("platform").notNull(),
  targetType: text("target_type").notNull(),
  status: targetStatusEnum("status").notNull().default("pending"),
  externalPostId: text("external_post_id"),
  publishedUrl: text("published_url"),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** PRD §12 `templates` — viral/vertical template packs (FR-04). Public, not user-owned. */
export const templates = pgTable("templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  vertical: text("vertical"),
  structureJson: jsonb("structure_json").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** PRD §12 `media_assets` — generated/uploaded media (FR-07). */
export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: userId(),
  type: mediaTypeEnum("type").notNull(),
  url: text("url").notNull(),
  meta: jsonb("meta"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** PRD §12 `api_keys` — public REST keys, stored hashed only (FR-12, PRD §17). */
export const apiKeys = pgTable("api_keys", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: userId(),
  name: text("name").notNull(),
  /** Last 4 chars shown in the dashboard; the full key is never persisted. */
  prefix: text("prefix").notNull(),
  hashedKey: text("hashed_key").notNull().unique(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** PRD §12 `sources` — repurpose inputs (FR-06). */
export const sources = pgTable("sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: userId(),
  type: sourceTypeEnum("type").notNull(),
  rawRef: text("raw_ref").notNull(),
  extractedText: text("extracted_text"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Admin feature flags (PRD §14 admin · Feature Flags). */
export const featureFlags = pgTable("feature_flags", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  enabled: boolean("enabled").notNull().default(false),
  description: text("description"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Audited admin actions (PRD §14 admin · Support/Impersonate "audited"). */
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: text("actor_id").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: text("target_id"),
  meta: jsonb("meta"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type CreditLedgerEntry = typeof creditLedger.$inferSelect;
export type FeatureFlag = typeof featureFlags.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type SocialAccount = typeof socialAccounts.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type PostTarget = typeof postTargets.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type MediaAsset = typeof mediaAssets.$inferSelect;
export type ApiKey = typeof apiKeys.$inferSelect;
export type Source = typeof sources.$inferSelect;
