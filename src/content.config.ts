import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { AREA_SLUGS } from './lib/areas.ts';

const sites = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sites' }),
  schema: z.object({
    name: z.string(),
    url: z.url(),
    domain: z.string(),
    description: z.string(),
    descriptionEn: z.string(),
    credit: z.string(),
    area: z.enum(AREA_SLUGS),
    tags: z.array(z.string()).min(2).max(6),
    education: z.boolean(),
    private: z.boolean(),
    loginRequired: z.boolean().default(false),
    // Set only when the price has been checked. Missing means unknown.
    pricing: z.enum(['free', 'freemium', 'paid']).optional(),
    // The date a find was added. Shows a "Ny" badge for 60 days.
    added: z.coerce.date().optional(),
    // Position in the spotlight, 1 is first.
    spotlight: z.number().int().positive().optional(),
  }),
});

export const collections = { sites };
