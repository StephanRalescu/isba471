import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),

	// Student-facing assignment specs in assignments/*.md(x) (public repo: never private).
	assignments: defineCollection({
		loader: glob({ pattern: '*.{md,mdx}', base: './assignments' }),
		schema: z.object({
			title: z.string(),
			points: z.number().int().optional(),
			due_week: z.number().int().optional(),
			track: z.enum(['both', 'individual', 'team']).optional(),
			visibility: z.literal('public').optional(),
			// Project milestones table: week, date and points come from schedule.yaml by `due` id.
			milestones: z
				.array(z.strictObject({ due: z.string(), deliverable: z.string(), individual: z.string(), team: z.string() }))
				.optional(),
		}),
	}),
};
