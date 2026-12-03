import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const articleSchema = z.object({
  title: z.string(),
  series: z.string(),
  description: z.string(),
  tags: z.array(z.string()).optional(),
  publishedDate: z.date(),
  modifiedDate: z.date()
});

const articleFiles = new Map<string, string>();

// The id is the last part of the article's URL, so it leaves out the series folder. Astro's own check for duplicate
// ids can miss them, because it loads files concurrently.
function articleId({ entry, data }: { entry: string; data: Record<string, unknown> }) {
  const id = String(data.slug ?? entry.replace(/^.*\/|\.mdx?$/g, ""));
  const other = articleFiles.get(id);
  if (other && other !== entry) {
    throw new Error(`${other} and ${entry} have the same URL: /articles/${id}`);
  }
  articleFiles.set(id, entry);
  return id;
}

export const collections = {
  articles: defineCollection({
    loader: glob({
      pattern: ["**/*.md", "**/*.mdx"],
      base: "./src/content/articles",
      generateId: articleId
    }),
    schema: articleSchema
  })
};
