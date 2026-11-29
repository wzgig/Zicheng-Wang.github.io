import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().default(""),
    description: z.string(),
    descriptionEn: z.string().default(""),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().default("Notes"),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    cover: z.string().optional(),
    author: z.string().default("Your Name"),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().default(""),
    summary: z.string(),
    summaryEn: z.string().default(""),
    date: z.coerce.date(),
    status: z.string().default("Ongoing"),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    url: z.string().optional(),
    repo: z.string().optional(),
    cover: z.string().optional(),
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/publications" }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().default(""),
    authors: z.array(z.string()).default([]),
    venue: z.string().default(""),
    year: z.number(),
    type: z.string().default("Article"),
    doi: z.string().optional(),
    pdf: z.string().optional(),
    featured: z.boolean().default(false),
  }),
});

const resources = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/resources" }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().default(""),
    description: z.string(),
    descriptionEn: z.string().default(""),
    kind: z.string().default("Link"),
    url: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog, projects, publications, resources };
