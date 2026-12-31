import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        abstract: z.string().optional(),
        tags: z.array(z.string()).default([]),
        audience: z.array(z.string()).default([]),
      }),
    }),
  }),
};
