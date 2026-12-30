import { defineCollection, z } from 'astro:content';

const guides = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.string(),
    updatedDate: z.string().optional(),
    category: z.string().default('Guide'),
    readingTime: z.string().default('4 min read'),
    relatedTools: z
      .array(
        z.object({
          name: z.string(),
          href: z.string(),
          desc: z.string(),
        })
      )
      .default([]),
  }),
});

export const collections = { guides };
