import { pgEnum } from "drizzle-orm/pg-core";

/** User roles (PRD §12 `users.role`). */
export const USER_ROLES = ["user", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Post lifecycle (PRD §12 `posts.status`). */
export const postStatusEnum = pgEnum("post_status", ["draft", "scheduled", "published", "failed"]);
export type PostStatus = (typeof postStatusEnum.enumValues)[number];

/** Per-target lifecycle (PRD §12 `post_targets.status`). */
export const targetStatusEnum = pgEnum("target_status", [
  "pending",
  "publishing",
  "published",
  "failed",
]);
export type TargetStatus = (typeof targetStatusEnum.enumValues)[number];

/** Supported platforms (PRD Appendix A; launch set = first four). */
export const platformEnum = pgEnum("platform", [
  "twitter",
  "linkedin",
  "instagram",
  "threads",
  "tiktok",
  "youtube",
  "facebook",
  "reddit",
  "bluesky",
]);
export type Platform = (typeof platformEnum.enumValues)[number];

/** Connected-account health (FR-02 / FR-10). */
export const socialAccountStatusEnum = pgEnum("social_account_status", [
  "active",
  "expired",
  "revoked",
  "error",
]);
export type SocialAccountStatus = (typeof socialAccountStatusEnum.enumValues)[number];

/** Repurpose source kinds (FR-06). */
export const sourceTypeEnum = pgEnum("source_type", ["url", "text", "pdf", "transcript"]);
export type SourceType = (typeof sourceTypeEnum.enumValues)[number];

/** Media kinds (FR-07 / visual engine). */
export const mediaTypeEnum = pgEnum("media_type", ["image", "video", "audio"]);
export type MediaType = (typeof mediaTypeEnum.enumValues)[number];

/** Billing plans (PRD §15). */
export const planEnum = pgEnum("plan", ["starter", "creator", "agency"]);
export type Plan = (typeof planEnum.enumValues)[number];

/** Stripe subscription states (FR-11). */
export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "incomplete",
]);
export type SubscriptionStatus = (typeof subscriptionStatusEnum.enumValues)[number];
