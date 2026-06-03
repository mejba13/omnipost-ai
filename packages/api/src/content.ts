import { z } from "zod";
import { platformContentSchema } from "./validation";

/**
 * Shape stored in `posts.content_json`: the source topic/template plus the
 * per-platform content (keyed by platform). One post fans out to many targets.
 */
export const postContentSchema = z.object({
  topic: z.string().optional(),
  templateId: z.string().uuid().optional(),
  perPlatform: z.record(z.string(), platformContentSchema).default({}),
});
export type PostContent = z.infer<typeof postContentSchema>;
