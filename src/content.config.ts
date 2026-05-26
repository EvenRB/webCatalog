import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const sites = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sites' }),
  schema: z.object({
    name: z.string(),
    url: z.string().url(),
    domain: z.string(),
    description: z.string(),
    credit: z.string(),
    category: z.string(),
    tags: z.array(z.string()).min(2).max(6).default([]),
    education: z.boolean(),
    private: z.boolean(),
    loginRequired: z.boolean().default(false),
    pricing: z.enum(['free', 'freemium', 'paid']).default('free'),
    previewMood: z.enum([
      '3d',
      'map',
      'science',
      'medical',
      'code',
      'design',
      'ai',
      'data',
      'writing',
      'video',
      'research',
      'utility',
      'image',
      'default',
    ]),
  }),
});

export const collections = { sites };
