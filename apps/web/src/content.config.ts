import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * Blog content collection (Astro 5 glob loader). Markdown lives in
 * `src/content/blog/*.md`; `id` is the filename slug. Frontmatter is validated
 * by the schema below so the index + article template stay type-safe.
 */
const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default("Engr. Mejba Ahmed"),
    tag: z.string().default("Operator notes"),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
