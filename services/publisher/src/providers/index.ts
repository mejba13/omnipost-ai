import type { PublishProvider } from "../provider";
import { StubProvider } from "./stub";
import { PostizProvider } from "./postiz";

export { StubProvider } from "./stub";
export { PostizProvider, type PostizConfig } from "./postiz";

export type ProviderKind = "stub" | "postiz" | "ayrshare";

/**
 * Select the publishing provider from env (PUBLISHER_PROVIDER). Defaults to the
 * stub so dev/test works with no external dependency. `postiz` is the chosen v1
 * path (PRD §16); `ayrshare` is a future drop-in.
 */
export function createProvider(env: NodeJS.ProcessEnv = process.env): PublishProvider {
  const kind = (env.PUBLISHER_PROVIDER ?? "stub") as ProviderKind;
  switch (kind) {
    case "postiz": {
      if (!env.POSTIZ_BASE_URL || !env.POSTIZ_API_KEY) {
        throw new Error("PUBLISHER_PROVIDER=postiz requires POSTIZ_BASE_URL and POSTIZ_API_KEY.");
      }
      return new PostizProvider({ baseUrl: env.POSTIZ_BASE_URL, apiKey: env.POSTIZ_API_KEY });
    }
    case "stub":
      return new StubProvider();
    default:
      throw new Error(`Unsupported PUBLISHER_PROVIDER: ${kind}`);
  }
}
