import { router } from "./trpc";
import { usersRouter } from "./routers/users";
import { accountsRouter } from "./routers/accounts";
import { postsRouter } from "./routers/posts";
import { templatesRouter } from "./routers/templates";
import { sourcesRouter } from "./routers/sources";
import { creditsRouter } from "./routers/credits";
import { apiKeysRouter } from "./routers/api-keys";
import { agentRouter } from "./routers/agent";
import { adminRouter } from "./routers/admin";
import { mediaRouter } from "./routers/media";
import { billingRouter } from "./routers/billing";

/** Internal tRPC root (PRD §10.3). Mounted by app + admin; never public. */
export const appRouter = router({
  users: usersRouter,
  accounts: accountsRouter,
  posts: postsRouter,
  templates: templatesRouter,
  sources: sourcesRouter,
  credits: creditsRouter,
  apiKeys: apiKeysRouter,
  agent: agentRouter,
  media: mediaRouter,
  billing: billingRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
