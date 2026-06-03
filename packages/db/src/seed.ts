import { createHash, randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "@better-auth/utils/password";
import { eq, inArray } from "drizzle-orm";
import type { Database } from "./client";
import { encryptTokens } from "./crypto";
import {
  account,
  apiKeys,
  auditLogs,
  creditLedger,
  featureFlags,
  mediaAssets,
  posts,
  postTargets,
  socialAccounts,
  sources,
  subscriptions,
  templates,
  user,
  type Plan,
  type Platform,
  type PostStatus,
  type SocialAccountStatus,
} from "./schema";

/**
 * Comprehensive demo seed. Idempotent + re-runnable: it clears prior demo data
 * (the known demo users — which cascades all their content — plus templates,
 * feature flags, and audit logs) and repopulates realistic, polished data so
 * every surface (calendar, publish-health, billing, admin, public API) looks
 * full and is testable. Timestamps are spread naturally across the past 30 and
 * next 14 days. See seed-cli.ts for the runnable `pnpm db:seed` entrypoint.
 */

export const DEMO_PASSWORD = "OmniPostDemo!2026";

const PLAN_CREDITS: Record<Plan, number> = { starter: 1250, creator: 5000, agency: 28000 };
const DAY = 86_400_000;

interface DemoUser {
  key: string;
  name: string;
  email: string;
  role: "user" | "admin";
  plan: Plan;
  sub: "active" | "trialing" | "past_due";
  balance: number;
}

const DEMO_USERS: DemoUser[] = [
  {
    key: "admin",
    name: "Mejba Ahmed",
    email: "admin@omnipost.io",
    role: "admin",
    plan: "creator",
    sub: "active",
    balance: 4800,
  },
  {
    key: "maya",
    name: "Maya Rodriguez",
    email: "maya@brightwave.agency",
    role: "user",
    plan: "agency",
    sub: "active",
    balance: 22400,
  },
  {
    key: "sara",
    name: "Sara Lin",
    email: "sara@saralin.co",
    role: "user",
    plan: "creator",
    sub: "active",
    balance: 3150,
  },
  {
    key: "devon",
    name: "Devon Brooks",
    email: "devon@devoncreates.com",
    role: "user",
    plan: "starter",
    sub: "trialing",
    balance: 980,
  },
  {
    key: "omar",
    name: "Omar Haddad",
    email: "omar@omarbuilds.com",
    role: "user",
    plan: "starter",
    sub: "past_due",
    balance: 240,
  },
];

const DEMO_EMAILS = DEMO_USERS.map((u) => u.email);

interface DemoAccount {
  user: string;
  platform: Platform;
  handle: string;
  display: string;
  status: SocialAccountStatus;
  pageId?: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    user: "maya",
    platform: "twitter",
    handle: "@mayabuilds",
    display: "Maya Rodriguez",
    status: "active",
  },
  {
    user: "maya",
    platform: "linkedin",
    handle: "maya-rodriguez",
    display: "Maya Rodriguez",
    status: "active",
    pageId: "brightwave-co",
  },
  {
    user: "maya",
    platform: "facebook",
    handle: "BrightwaveAgency",
    display: "Brightwave",
    status: "expired",
    pageId: "10293847561",
  },
  {
    user: "maya",
    platform: "instagram",
    handle: "@brightwave.agency",
    display: "Brightwave Agency",
    status: "active",
  },
  { user: "sara", platform: "twitter", handle: "@saralin", display: "Sara Lin", status: "active" },
  { user: "sara", platform: "threads", handle: "@saralin", display: "Sara Lin", status: "active" },
  { user: "sara", platform: "linkedin", handle: "sara-lin", display: "Sara Lin", status: "active" },
  {
    user: "devon",
    platform: "instagram",
    handle: "@devoncreates",
    display: "Devon Brooks",
    status: "active",
  },
  {
    user: "devon",
    platform: "tiktok",
    handle: "@devonbrooks",
    display: "Devon Brooks",
    status: "revoked",
  },
  {
    user: "devon",
    platform: "youtube",
    handle: "@DevonBrooks",
    display: "Devon Brooks",
    status: "active",
  },
  {
    user: "omar",
    platform: "reddit",
    handle: "u/omarbuilds",
    display: "omarbuilds",
    status: "active",
  },
  {
    user: "omar",
    platform: "bluesky",
    handle: "@omar.bsky.social",
    display: "Omar Haddad",
    status: "active",
  },
];

const DEMO_TEMPLATES = [
  {
    name: "Hook → Insight → CTA",
    category: "thought-leadership",
    vertical: "b2b",
    structureJson: { blocks: ["hook", "insight", "proof", "cta"], tone: "operator-to-operator" },
  },
  {
    name: "5 Lessons Listicle",
    category: "educational",
    vertical: null,
    structureJson: { blocks: ["intro", "list:5", "takeaway"], tone: "concise" },
  },
  {
    name: "Contrarian Take",
    category: "engagement",
    vertical: "b2b",
    structureJson: { blocks: ["bold-claim", "why", "nuance", "cta"], tone: "confident" },
  },
  {
    name: "Build in Public Update",
    category: "storytelling",
    vertical: "saas",
    structureJson: { blocks: ["metric", "story", "lesson"], tone: "candid" },
  },
  {
    name: "Customer Win Story",
    category: "social-proof",
    vertical: "saas",
    structureJson: { blocks: ["problem", "solution", "result"], tone: "warm" },
  },
  {
    name: "Myth vs Reality",
    category: "educational",
    vertical: "health-tech",
    structureJson: { blocks: ["myth", "reality", "evidence"], tone: "authoritative" },
  },
  {
    name: "Before / After Transformation",
    category: "storytelling",
    vertical: "ecommerce",
    structureJson: { blocks: ["before", "after", "how"], tone: "visual" },
  },
  {
    name: "Hot Take Thread",
    category: "engagement",
    vertical: null,
    structureJson: { blocks: ["claim", "thread:5", "wrap"], tone: "punchy" },
  },
  {
    name: "Carousel: 7 Quick Tips",
    category: "educational",
    vertical: "creator",
    structureJson: { blocks: ["cover", "slides:7", "cta"], tone: "practical" },
  },
  {
    name: "Launch Announcement",
    category: "promotional",
    vertical: "saas",
    structureJson: { blocks: ["news", "why-it-matters", "cta"], tone: "energetic" },
  },
  {
    name: "Weekly Roundup",
    category: "newsletter",
    vertical: null,
    structureJson: { blocks: ["intro", "links:5", "signoff"], tone: "curated" },
  },
  {
    name: "Question Hook",
    category: "engagement",
    vertical: null,
    structureJson: { blocks: ["question", "perspective", "invite"], tone: "curious" },
  },
  {
    name: "Data Drop",
    category: "thought-leadership",
    vertical: "b2b",
    structureJson: { blocks: ["stat", "context", "implication"], tone: "analytical" },
  },
  {
    name: "Behind the Scenes",
    category: "storytelling",
    vertical: "creator",
    structureJson: { blocks: ["scene", "process", "reveal"], tone: "personal" },
  },
];

const DEMO_SOURCES = [
  {
    user: "sara",
    type: "url" as const,
    rawRef: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    extractedText:
      "In this 18-minute talk, the speaker breaks down how interest-based feeds reward consistency over follower count, and why a repeatable publishing cadence beats sporadic viral attempts. Key takeaway: ship daily, measure weekly, double down on the format that compounds.",
  },
  {
    user: "maya",
    type: "url" as const,
    rawRef: "https://brightwave.agency/blog/distribution-playbook-2026",
    extractedText:
      "Our 2026 distribution playbook: one pillar idea per week, atomized into 9 platform-native posts. We cover the repurposing matrix, the 3-touch scheduling rhythm, and the metrics that actually predict pipeline (saves and profile visits, not likes).",
  },
  {
    user: "devon",
    type: "pdf" as const,
    rawRef: "creator-economy-q3-report.pdf",
    extractedText:
      "Q3 creator report: short-form video retention is up 12% YoY when the first frame contains on-screen text. Carousels remain the highest-saved format on Instagram and LinkedIn. Recommended posting windows shifted 90 minutes earlier across most niches.",
  },
  {
    user: "sara",
    type: "transcript" as const,
    rawRef: "the-operators-podcast-ep-42.mp3",
    extractedText:
      "Podcast episode 42 transcript: the guest argues that the moat for solo founders is distribution, not features. She walks through building an audience to 170k on fully scheduled posts, and how she turned one newsletter into a month of cross-platform content.",
  },
];

/** Professional, ready-to-publish copy. `text` is X-safe (<280); `body` is the longer variant. */
const POST_COPY: { text: string; body?: string }[] = [
  {
    text: "Most content advice is backwards.\n\nYou don't need more ideas. You need one idea, shipped to every channel, every week.\n\nDistribution is the moat — not the draft.",
    body: "Most content advice is backwards.\n\nYou don't need more ideas. You need one idea, shipped to every channel, every week.\n\nHere's the shift that changed everything for us:\n\n• Pick one pillar idea\n• Atomize it into platform-native posts\n• Schedule the whole week in one sitting\n\nConsistency compounds. Distribution is the moat — not the draft.",
  },
  {
    text: "Scheduling your posts does not hurt your reach.\n\nModern feeds are interest-based, not recency-based. What matters is whether the content earns the next swipe.\n\nWrite for the algorithm's job: keep people watching.",
  },
  {
    text: "We went from 0 → 170k followers on 100% scheduled posts.\n\nNo luck. No daily grind. Just a repeatable system:\n\nTopic → template → 7 platform-tailored drafts → calendar → done.",
    body: "We went from 0 → 170k followers on 100% scheduled posts.\n\nNo luck. No daily grind. Just a repeatable system you can run in under an hour a week:\n\n1. Drop a topic\n2. Pick a proven template\n3. Generate 7 platform-tailored drafts\n4. Review the previews\n5. Drag them onto the calendar\n\nThe boring system beats the heroic sprint every time.",
  },
  {
    text: 'Hot take: your "posting more" problem is actually a "repurposing less" problem.\n\nOne podcast = 1 thread + 3 carousels + 5 shorts + a newsletter.\n\nStop creating from scratch. Start remixing.',
  },
  {
    text: "The 3 metrics that actually predict growth in 2026:\n\n1. Saves (intent to revisit)\n2. Profile visits (curiosity)\n3. Shares (trust)\n\nLikes are vanity. Saves are pipeline.",
  },
  {
    text: "Founders: you are one good distribution habit away from your next 10 customers.\n\nNot a new feature. Not a rebrand. A consistent, native presence where your buyers already scroll.",
    body: "Founders: you are one good distribution habit away from your next 10 customers.\n\nNot a new feature. Not a rebrand.\n\nA consistent, native presence where your buyers already scroll — answering the questions they're already asking.\n\nBuild the habit. Let it compound.",
  },
  {
    text: "I audited 50 creator accounts last month.\n\nThe ones that grew didn't post the most. They posted the most consistently in one format.\n\nDepth in one format > shallow everywhere.",
  },
  {
    text: "Myth: you need to be on every platform.\n\nReality: you need to be reliable on the 2–3 where your audience actually is — then expand once the system runs itself.",
  },
  {
    text: "Your first line is 80% of the work.\n\nIf the hook doesn't earn the second line, nothing else matters.\n\nWrite 10 hooks. Keep 1. Ship it.",
  },
  {
    text: "Behind the scenes: this week's content took 41 minutes to produce and will run across 6 platforms for 7 days.\n\nThe leverage isn't AI writing faster. It's never reformatting by hand again.",
  },
  {
    text: "Repurposing matrix we use for every long-form piece:\n\n• YouTube → 1 X thread\n• Thread → 1 carousel\n• Carousel → 5 quote cards\n• All of it → 1 newsletter\n\nOne idea. Ten assets.",
  },
  {
    text: 'The best time to post is when you\'ll actually be consistent.\n\nA "perfect" slot you miss beats nothing. An okay slot you hit every day beats everything.',
    body: 'The best time to post is when you\'ll actually be consistent.\n\nEveryone obsesses over the optimal window. But a "perfect" 7:43am slot you miss beats nothing — and an okay slot you hit every single day beats everything.\n\nPick a cadence. Defend it. Let the calendar do the discipline for you.',
  },
  {
    text: "Stop writing captions like press releases.\n\nWrite like you'd text a smart friend who's busy. Short lines. One idea. A reason to care in the first 5 words.",
  },
  {
    text: "We replaced 6 subscriptions with one workflow this quarter.\n\nWriter, scheduler, design tool, repurposer — all duct-taped together. Now it's one bill and one calendar.\n\nSimplicity is a growth strategy.",
  },
  {
    text: "If you're an automation builder: the boring win is account abstraction.\n\nConnect once, reference an account ID, and let the API handle tokens, rate limits, and retries. Build the agent — let the pipes handle distribution.",
  },
  {
    text: "Reminder: 1 great post repurposed 9 ways will always beat 9 mediocre posts written from scratch.\n\nWork the idea, not the clock.",
  },
];

// ---- helpers ----

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shortId(): string {
  return randomBytes(7).toString("hex");
}

function genApiKey(): { key: string; prefix: string; hashedKey: string } {
  const key = "op_live_" + randomBytes(24).toString("hex");
  return { key, prefix: key.slice(-4), hashedKey: createHash("sha256").update(key).digest("hex") };
}

function publishedUrl(platform: Platform, handle: string, id: string): string {
  const h = handle.replace(/^[@u]\/?/, "").replace(/^@/, "");
  switch (platform) {
    case "twitter":
      return `https://x.com/${h}/status/${id}`;
    case "linkedin":
      return `https://www.linkedin.com/feed/update/urn:li:activity:${id}`;
    case "instagram":
      return `https://www.instagram.com/p/${id}/`;
    case "threads":
      return `https://www.threads.net/@${h}/post/${id}`;
    case "tiktok":
      return `https://www.tiktok.com/@${h}/video/${id}`;
    case "youtube":
      return `https://www.youtube.com/watch?v=${id}`;
    case "facebook":
      return `https://www.facebook.com/${h}/posts/${id}`;
    case "reddit":
      return `https://www.reddit.com/user/${h}/comments/${id}/`;
    case "bluesky":
      return `https://bsky.app/profile/${h}/post/${id}`;
  }
}

const FAILURE_REASONS = [
  "Access token expired — reconnect the account.",
  "Rate limited by the platform API (HTTP 429). Will retry.",
  "Media rejected: aspect ratio outside platform limits.",
  "Platform API returned 503 — service temporarily unavailable.",
];

const MEDIA_REQUIRED: ReadonlySet<Platform> = new Set(["instagram", "tiktok", "youtube"]);

function imageUrl(n: number): string {
  return `https://picsum.photos/seed/omnipost-${n}/1080/1080`;
}

/** Build an append-only ledger that ends exactly at `finalBalance`. */
export function buildCreditLedger(
  plan: Plan,
  finalBalance: number,
  nowMs: number,
): { delta: number; reason: string; balance: number; createdAt: Date }[] {
  const planCredits = PLAN_CREDITS[plan];
  const entries: { delta: number; reason: string; balance: number; createdAt: Date }[] = [];
  let balance = planCredits;
  entries.push({
    delta: planCredits,
    reason: `plan.${plan}.refill`,
    balance,
    createdAt: new Date(nowMs - 30 * DAY),
  });

  const total = planCredits - finalBalance; // amount to consume over the cycle
  if (total <= 0) return entries;

  // Spread consumption across N debits; the last absorbs the remainder so the
  // running balance lands exactly on `finalBalance`.
  const N = Math.min(14, Math.max(3, Math.round(total / 200)));
  const base = Math.max(1, Math.floor(total / N));
  let consumed = 0;
  for (let i = 0; i < N; i++) {
    const amount = i === N - 1 ? total - consumed : base;
    consumed += amount;
    balance -= amount;
    const reason =
      amount >= 100 ? "video.generate" : amount >= 10 ? "voice.generate" : "image.generate";
    const day = Math.max(1, Math.round(27 - (i * 26) / N));
    entries.push({
      delta: -amount,
      reason,
      balance,
      createdAt: new Date(nowMs - day * DAY + (i % 5) * 2 * 3_600_000),
    });
  }
  return entries.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

export interface SeedSummary {
  users: number;
  accounts: number;
  subscriptions: number;
  templates: number;
  sources: number;
  mediaAssets: number;
  ledgerEntries: number;
  featureFlags: number;
  posts: { draft: number; scheduled: number; published: number; failed: number; total: number };
  postTargets: number;
  apiKeys: { owner: string; name: string; key: string }[];
  logins: { email: string; role: string; plan: string }[];
  password: string;
}

export async function seedDatabase(
  db: Database,
  opts: { encryptionKey: Buffer; nowMs?: number },
): Promise<SeedSummary> {
  const nowMs = opts.nowMs ?? Date.now();
  const rng = mulberry32(20260602);

  // ---- 1. Clear prior demo data (idempotent) ----
  await db.delete(auditLogs);
  await db.delete(featureFlags);
  await db.delete(templates);
  await db.delete(user).where(inArray(user.email, DEMO_EMAILS)); // cascades all user-owned data

  // ---- 2. Users (+ credential accounts so demo logins work) ----
  const userId: Record<string, string> = {};
  for (const u of DEMO_USERS) {
    const id = randomUUID();
    userId[u.key] = id;
    const ts = new Date(nowMs - 45 * DAY);
    await db.insert(user).values({
      id,
      name: u.name,
      email: u.email,
      emailVerified: true,
      image: `https://i.pravatar.cc/150?u=${encodeURIComponent(u.email)}`,
      role: u.role,
      planId: u.plan,
      createdAt: ts,
      updatedAt: ts,
    });
    await db.insert(account).values({
      id: randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: await hashPassword(DEMO_PASSWORD),
      createdAt: ts,
      updatedAt: ts,
    });
  }

  // ---- 3. Subscriptions ----
  for (const u of DEMO_USERS) {
    const periodEnd = u.sub === "past_due" ? new Date(nowMs - 3 * DAY) : new Date(nowMs + 21 * DAY);
    await db.insert(subscriptions).values({
      userId: userId[u.key]!,
      plan: u.plan,
      status: u.sub,
      stripeId: `sub_demo_${u.key}`,
      periodEnd,
    });
  }

  // ---- 4. Credit ledger (matches each user's balance) ----
  let ledgerEntries = 0;
  for (const u of DEMO_USERS) {
    const entries = buildCreditLedger(u.plan, u.balance, nowMs);
    await db.insert(creditLedger).values(entries.map((e) => ({ ...e, userId: userId[u.key]! })));
    ledgerEntries += entries.length;
  }

  // ---- 5. Connected social accounts ----
  const accountByUserPlatform: Record<
    string,
    { id: string; handle: string; status: SocialAccountStatus }
  > = {};
  const accountsByUser: Record<string, { id: string; platform: Platform; handle: string }[]> = {};
  for (const a of DEMO_ACCOUNTS) {
    const id = randomUUID();
    const expiresAt = a.status === "expired" ? nowMs - 5 * DAY : nowMs + 60 * DAY;
    await db.insert(socialAccounts).values({
      id,
      userId: userId[a.user]!,
      platform: a.platform,
      externalId: `${a.platform}_${shortId()}`,
      pageId: a.pageId ?? null,
      displayName: a.display,
      encryptedTokens: encryptTokens(
        { accessToken: `demo_${shortId()}`, refreshToken: `demo_${shortId()}`, expiresAt },
        opts.encryptionKey,
      ),
      status: a.status,
      createdAt: new Date(nowMs - 40 * DAY),
      updatedAt: new Date(nowMs - 2 * DAY),
    });
    accountByUserPlatform[`${a.user}:${a.platform}`] = { id, handle: a.handle, status: a.status };
    (accountsByUser[a.user] ??= []).push({ id, platform: a.platform, handle: a.handle });
  }

  // ---- 6. Templates ----
  const tpl = await db.insert(templates).values(DEMO_TEMPLATES).returning({ id: templates.id });
  const templateIds = tpl.map((t) => t.id);

  // ---- 7. Sources ----
  for (const s of DEMO_SOURCES) {
    await db.insert(sources).values({
      userId: userId[s.user]!,
      type: s.type,
      rawRef: s.rawRef,
      extractedText: s.extractedText,
      createdAt: new Date(nowMs - Math.floor(rng() * 20 + 1) * DAY),
    });
  }

  // ---- 8. Media assets (images + carousels) ----
  let mediaCount = 0;
  const mediaOwners = ["maya", "sara", "devon"];
  for (let i = 0; i < 9; i++) {
    const owner = mediaOwners[i % mediaOwners.length]!;
    const isCarousel = i % 3 === 0;
    await db.insert(mediaAssets).values({
      userId: userId[owner]!,
      type: "image",
      url: imageUrl(i + 1),
      meta: isCarousel
        ? { kind: "carousel", slides: [imageUrl(i + 1), imageUrl(i + 21), imageUrl(i + 41)] }
        : { kind: "image", prompt: "Midnight gradient quote card, electric blue to violet" },
      createdAt: new Date(nowMs - Math.floor(rng() * 25 + 1) * DAY),
    });
    mediaCount += 1;
  }

  // ---- 9. Posts + targets, spread across statuses & time ----
  const authorKeys = ["maya", "sara", "devon", "omar", "admin"];
  const counts = { draft: 0, scheduled: 0, published: 0, failed: 0, total: 0 };
  let targetCount = 0;
  let copyIdx = 0;
  let imgSeed = 100;

  async function createPost(
    authorKey: string,
    status: PostStatus,
    when: Date,
    opts2: { failable?: boolean } = {},
  ): Promise<void> {
    const accts = (accountsByUser[authorKey] ?? []).filter((a) => {
      const meta = accountByUserPlatform[`${authorKey}:${a.platform}`]!;
      // failed posts may target a broken account; others use healthy ones.
      return opts2.failable ? true : meta.status === "active";
    });
    if (accts.length === 0) return;

    const fanout = status === "draft" ? 1 : Math.min(accts.length, 1 + Math.floor(rng() * 3));
    const chosen = [...accts].sort(() => rng() - 0.5).slice(0, fanout);
    const idea = POST_COPY[copyIdx % POST_COPY.length]!;
    copyIdx += 1;
    const isThread = idea.text.includes("\n\n1.") || rng() < 0.15;

    const perPlatform: Record<string, { text: string; mediaUrls: string[] }> = {};
    for (const a of chosen) {
      const longform = a.platform === "linkedin" || a.platform === "facebook";
      const text = (longform && idea.body ? idea.body : idea.text).slice(
        0,
        a.platform === "twitter" || a.platform === "bluesky" ? 280 : 2200,
      );
      const needsMedia = MEDIA_REQUIRED.has(a.platform) || rng() < 0.35;
      perPlatform[a.platform] = { text, mediaUrls: needsMedia ? [imageUrl(imgSeed++)] : [] };
    }

    const postId = randomUUID();
    const scheduledTime = status === "draft" ? null : when;
    const targetsPublished: string[] = [];

    await db.insert(posts).values({
      id: postId,
      userId: userId[authorKey]!,
      contentJson: {
        topic: idea.text.split("\n")[0]!.slice(0, 80),
        templateId: templateIds[copyIdx % templateIds.length],
        thread: isThread,
        perPlatform,
      },
      status,
      scheduledTime,
      publishedUrl: null,
      createdAt: status === "draft" ? when : new Date(when.getTime() - 2 * DAY),
      updatedAt: when,
    });

    for (const a of chosen) {
      const meta = accountByUserPlatform[`${authorKey}:${a.platform}`]!;
      let tStatus: "pending" | "publishing" | "published" | "failed" = "pending";
      let extId: string | null = null;
      let pubUrl: string | null = null;
      let error: string | null = null;

      if (status === "published") {
        tStatus = "published";
        extId = shortId();
        pubUrl = publishedUrl(a.platform, a.handle, extId);
        targetsPublished.push(pubUrl);
      } else if (status === "failed") {
        tStatus = "failed";
        error =
          meta.status === "expired" || meta.status === "revoked"
            ? "Access token expired — reconnect the account."
            : FAILURE_REASONS[Math.floor(rng() * FAILURE_REASONS.length)]!;
      }

      if (status === "draft") continue;

      await db.insert(postTargets).values({
        postId,
        accountId: a.id,
        platform: a.platform,
        targetType: a.platform,
        status: tStatus,
        externalPostId: extId,
        publishedUrl: pubUrl,
        error,
        createdAt: new Date(when.getTime() - 2 * DAY),
        updatedAt: when,
      });
      targetCount += 1;
    }

    if (status === "published" && targetsPublished[0]) {
      await db.update(posts).set({ publishedUrl: targetsPublished[0] }).where(eq(posts.id, postId));
    }
    counts[status] += 1;
    counts.total += 1;
  }

  // Published — 24 across the past 30 days
  for (let i = 0; i < 24; i++) {
    const day = -1 - Math.floor((i * 29) / 24);
    const hour = [9, 12, 15, 18][i % 4]!;
    const when = new Date(nowMs + day * DAY);
    when.setHours(hour, (i * 7) % 60, 0, 0);
    await createPost(authorKeys[i % 4]!, "published", when);
  }
  // Scheduled — 14 across the next 14 days
  for (let i = 0; i < 14; i++) {
    const when = new Date(nowMs + i * DAY);
    when.setHours([8, 11, 14, 17, 20][i % 5]!, (i * 13) % 60, 0, 0);
    await createPost(authorKeys[i % 4]!, "scheduled", when);
  }
  // Drafts — 8 recent
  for (let i = 0; i < 8; i++) {
    const when = new Date(nowMs - (i % 6) * DAY);
    await createPost(authorKeys[i % 4]!, "draft", when);
  }
  // Failed — 5 in the past (favor accounts with broken tokens)
  for (let i = 0; i < 5; i++) {
    const when = new Date(nowMs - (2 + i * 3) * DAY);
    when.setHours(10 + i, 0, 0, 0);
    await createPost(["maya", "devon", "maya", "sara", "devon"][i]!, "failed", when, {
      failable: true,
    });
  }

  // ---- 10. API keys (agency + a creator) ----
  const apiKeyDefs = [
    { owner: "maya", name: "Production n8n" },
    { owner: "maya", name: "Make.com scenario" },
    { owner: "sara", name: "Personal scripts" },
  ];
  const apiKeySummary: { owner: string; name: string; key: string }[] = [];
  for (const def of apiKeyDefs) {
    const { key, prefix, hashedKey } = genApiKey();
    await db.insert(apiKeys).values({
      userId: userId[def.owner]!,
      name: def.name,
      prefix,
      hashedKey,
      lastUsedAt: new Date(nowMs - Math.floor(rng() * 5 + 1) * DAY),
      createdAt: new Date(nowMs - 20 * DAY),
    });
    apiKeySummary.push({ owner: def.owner, name: def.name, key });
  }

  // ---- 11. Feature flags ----
  const flags = [
    { key: "agent.v2", enabled: true, description: "New Agent generation pipeline" },
    { key: "faceless_video", enabled: false, description: "Faceless AI video engine (P1)" },
    { key: "ai_coach", enabled: false, description: "AI Coach scorecard (P1)" },
    { key: "annual_billing", enabled: true, description: "Annual plans with ~17% discount" },
  ];
  await db.insert(featureFlags).values(flags);

  // ---- 12. Audit log (a few admin actions for polish) ----
  await db.insert(auditLogs).values([
    {
      actorId: userId.admin!,
      action: "user.adjustCredits",
      targetType: "user",
      targetId: userId.devon!,
      meta: { delta: 250, reason: "goodwill" },
      createdAt: new Date(nowMs - 6 * DAY),
    },
    {
      actorId: userId.admin!,
      action: "user.setRole",
      targetType: "user",
      targetId: userId.maya!,
      meta: { role: "user" },
      createdAt: new Date(nowMs - 4 * DAY),
    },
    {
      actorId: userId.admin!,
      action: "feature_flag.set",
      targetType: "flag",
      targetId: "agent.v2",
      meta: { enabled: true },
      createdAt: new Date(nowMs - 2 * DAY),
    },
  ]);

  return {
    users: DEMO_USERS.length,
    accounts: DEMO_ACCOUNTS.length,
    subscriptions: DEMO_USERS.length,
    templates: DEMO_TEMPLATES.length,
    sources: DEMO_SOURCES.length,
    mediaAssets: mediaCount,
    ledgerEntries,
    featureFlags: flags.length,
    posts: counts,
    postTargets: targetCount,
    apiKeys: apiKeySummary,
    logins: DEMO_USERS.map((u) => ({ email: u.email, role: u.role, plan: u.plan })),
    password: DEMO_PASSWORD,
  };
}
