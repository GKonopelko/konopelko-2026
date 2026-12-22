import { defineCollection, z } from 'astro:content';

const langEnum = z.enum(['ru', 'fi', 'en']).default('ru');

const faqCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    order: z.number().default(100),
    featured: z.boolean().default(false),
    category: z.enum(['learning', 'translation']).default('learning'),
    lang: langEnum,
    fb_rvf: z.string().nullable().optional(),
    fb_helsinki: z.string().nullable().optional(),
    fb_pmzh: z.string().nullable().optional(),
    fb_result: z.string().optional(),
  }),
});

const articlesCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date().optional(),
    order: z.number().default(100),
    category: z.enum(['learning', 'translation', 'both']).default('learning'),
    lang: langEnum,
    draft: z.boolean().default(false),
    toc: z.boolean().default(true),
    fb_rvf: z.string().optional(),
    fb_helsinki: z.string().optional(),
    fb_pmzh: z.string().optional(),
    fb_result: z.string().optional(),
  }),
});

export const collections = {
  faq: faqCollection,
  articles: articlesCollection,
};
