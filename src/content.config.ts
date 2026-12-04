import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),

	// Student-facing assignment specs in assignments/*.md (public repo: never private).
	assignments: defineCollection({
		loader: glob({ pattern: '*.md', base: './assignments' }),
		schema: z.object({
			title: z.string(),
			points: z.number().int().optional(),
			due_week: z.number().int().optional(),
			track: z.enum(['both', 'individual', 'team']).optional(),
			visibility: z.literal('public').optional(),
		}),
	}),
};
