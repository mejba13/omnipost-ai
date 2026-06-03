import { serve } from "@hono/node-server";
import { createApp } from "./app";

const port = Number(process.env.PUBLIC_API_PORT ?? 8080);
const app = createApp();

serve({ fetch: app.fetch, port });
console.log(`[public-api] listening on :${port} (v2)`);
