import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const portfolio = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/portfolio' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    category: z.enum(['hvac', 'arsitektur']),
    categoryLabel: z.string(),
    location: z.string().default('—'),
    locationNote: z.string().optional(),
    summary: z.string(),
    seoTitle: z.string().optional(),
    cover: z.string(),
    coverAlt: z.string(),
    gallery: z.array(z.object({ src: z.string(), alt: z.string() })),
    scope: z.array(z.string()),
    service: z.string()
  })
});

export const collections = { portfolio };
