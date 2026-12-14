import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const httpUrlSchema = z
  .string()
  .trim()
  .refine((v) => /^https?:\/\//i.test(v), '链接需以 http:// 或 https:// 开头');

const copyrightSchema = z.union([
  z.boolean(),
  z.object({
    type: z.enum(['original', 'reprint', 'translation']).optional().default('original'),
    author: z.string().trim().min(1).optional(),
    authorUrl: httpUrlSchema.optional(),
    source: z.string().trim().min(1).optional(),
    sourceUrl: httpUrlSchema.optional(),
    license: z.string().trim().min(1).optional(),
    licenseUrl: httpUrlSchema.optional(),
    notice: z.string().trim().min(1).optional(),
  }),
]);

export type PostCopyright = z.infer<typeof copyrightSchema>;

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().transform((v) => v.replace(/[\r\n]+/g, ' ').trim()),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    abbrlink: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
    tags: z
      .union([z.array(z.string()), z.string(), z.null()])
      .optional()
      .transform((val) => {
        if (!val) return [];
        if (Array.isArray(val)) return val.map((t) => t.trim()).filter(Boolean);
        return [val.trim()].filter(Boolean);
      }),
    cover: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    draft: z.boolean().optional().default(false),
    top: z.boolean().optional().default(false),
    label: z.union([z.string(), z.boolean()]).optional(),
    copyright: copyrightSchema.optional(),
  }),
});

export const collections = { posts };
