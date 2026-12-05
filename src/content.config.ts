import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({
    base: './_posts',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string().optional(),
    pillar: z.string(),
    format: z.string(),
    featured: z.boolean().optional(),
    toc: z.boolean().optional(),
    recommended: z.array(z.string()).optional(),
    header: z.object({
      og_image: z.string().optional(),
      teaser: z.string().optional(),
    }).optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ base: './_pages', pattern: '{about,about_zh}.md' }),
});

export const collections = { posts, pages };
