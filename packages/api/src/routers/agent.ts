import { z } from "zod";
import { posts, platformEnum } from "@omnipost/db";
import { router, protectedProcedure } from "../trpc";
import { generateDrafts } from "../ai";
import type { PostContent } from "../content";

/**
 * Agent: topic → multi-platform drafts (FR-03, Flow A). Generates per-platform
 * content via the AI service (with local fallback) and saves it as a draft post.
 */
export const agentRouter = router({
  generate: protectedProcedure
    .input(
      z.object({
        topic: z.string().min(3).max(500),
        platforms: z.array(z.enum(platformEnum.enumValues)).min(1),
        templateId: z.string().uuid().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const drafts = await generateDrafts({ topic: input.topic, platforms: input.platforms });
      const content: PostContent = {
        topic: input.topic,
        templateId: input.templateId,
        perPlatform: drafts,
      };
      const rows = await ctx.db
        .insert(posts)
        .values({ userId: ctx.userId, contentJson: content })
        .returning();
      return { post: rows[0]!, drafts };
    }),
});
