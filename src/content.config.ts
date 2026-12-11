import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),

	// Weekly module content: modules/week-NN.mdx. Each "## Lesson N: ..." section is also
	// the narration script for that lesson's video.
	modules: defineCollection({
		loader: glob({ pattern: 'week-*.mdx', base: './modules' }),
		schema: z.object({
			week: z.number().int(),
			objectives: z.array(z.string()).min(1),
			readings: z
				.array(z.object({ title: z.string(), detail: z.string().optional(), url: z.url().optional() }))
				.default([]),
		}),
	}),

	// Student-facing assignment specs in assignments/*.md(x) (public repo: never private).
	assignments: defineCollection({
		loader: glob({ pattern: '*.{md,mdx}', base: './assignments' }),
		schema: z.object({
			title: z.string(),
			// Due item id in schedule.yaml: due date and points come from there (never hard-coded).
			due: z.string().optional(),
			track: z.enum(['both', 'individual', 'team']).optional(),
			// Rubric: weights are percentages of the assignment's points and must add up to 100.
			rubric: z
				.array(z.strictObject({ criterion: z.string(), weight: z.number().positive(), full_credit: z.string() }))
				.optional()
				.refine((r) => !r || r.reduce((a, c) => a + c.weight, 0) === 100, 'rubric weights must add up to 100'),
			visibility: z.literal('public').optional(),
			// Project milestones table: week, date and points come from schedule.yaml by `due` id.
			milestones: z
				.array(z.strictObject({ due: z.string(), deliverable: z.string(), individual: z.string(), team: z.string() }))
				.optional(),
		}),
	}),
};
