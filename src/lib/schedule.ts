/**
 * Schedule loader: parses and validates schedule.yaml, the single source of truth
 * for weeks, dates, deadlines and points. Any broken rule fails the build.
 *
 * Rules checked: weeks are numbered 1..N in order, each week (and the break)
 * starts on a Monday exactly 7 days after the previous one, each deadline is
 * the Sunday that ends its week (or the Monday after, only with `due_moved`),
 * the point items add up to `total` (1000), due item ids are unique, and every
 * graded item has a due item with the same id (so its due week is known).
 */
import { parse } from 'yaml';
import { z } from 'astro/zod';
import raw from '../../schedule.yaml?raw';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected a YYYY-MM-DD date');

// A due item is plain text, or { id, text } when other pages need to refer to it.
const dueItemSchema = z.union([
	z.string().transform((text) => ({ id: undefined as string | undefined, text })),
	z.strictObject({ id: z.string().regex(/^[a-z0-9_]+$/, 'ids use a-z, 0-9 and _'), text: z.string() }),
]);

const weekSchema = z.strictObject({
	week: z.number().int().positive(),
	start: isoDate,
	due: isoDate.optional(),
	due_moved: z.string().optional(),
	end: isoDate.optional(),
	buffer: z.boolean().optional(),
	notes: z.string().optional(),
	module: z.string().optional(),
	topics: z.array(z.string()).default([]),
	lab: z.string().nullable().optional(),
	due_items: z.array(dueItemSchema).default([]),
});

const breakSchema = z.strictObject({
	break: z.string(),
	start: isoDate,
	end: isoDate,
});

const scheduleSchema = z.strictObject({
	term: z.string(),
	course: z.string(),
	delivery: z.string(),
	due_time: z.string().regex(/^\d{2}:\d{2} \S+$/, 'expected "HH:MM Area/City"'),
	points: z.record(z.string(), z.number().int().nonnegative()),
	weeks: z.array(z.union([weekSchema, breakSchema])),
});

export type Week = z.infer<typeof weekSchema>;
export type Break = z.infer<typeof breakSchema>;
export type DueItem = Week['due_items'][number];

/** Point items, grouped for the syllabus. Every key must exist in schedule.yaml, and vice versa. */
export const pointGroups = [
	{
		label: 'Minor assignments',
		items: [
			['minor_1', 'Minor 1'],
			['minor_2', 'Minor 2'],
			['minor_3', 'Minor 3'],
		],
	},
	{
		label: 'Major assignment',
		items: [
			['major_part_a_as_is', 'Part A: as-is model'],
			['major_part_b_pia_to_be', 'Part B: process improvement analysis and to-be model'],
		],
	},
	{
		label: 'Project',
		items: [
			['p1_proposal', 'P1 Proposal'],
			['p2_shell', 'P2 Workflow shell'],
			['p3_configured_build', 'P3 Configured build'],
			['p4_test_eval_log', 'P4 Test and evaluation log'],
			['p5_demo_video', 'P5 Demo video'],
			['final_product', 'Final product (workflow, documentation, individual reflection)'],
		],
	},
] as const;

const DAY = 24 * 60 * 60 * 1000;
const toDate = (iso: string) => new Date(`${iso}T12:00:00Z`); // noon UTC: no timezone drift
const weekday = (iso: string) => toDate(iso).getUTCDay(); // 0 = Sunday, 1 = Monday
const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / DAY);

export function parseSchedule(text: string) {
	const data = scheduleSchema.parse(parse(text));
	const errors: string[] = [];

	let expectedWeek = 1;
	let previousStart: string | undefined;
	for (const item of data.weeks) {
		const name = 'week' in item ? `Week ${item.week}` : item.break;
		if (weekday(item.start) !== 1) errors.push(`${name}: start ${item.start} is not a Monday`);
		if (previousStart && daysBetween(previousStart, item.start) !== 7) {
			errors.push(`${name}: start ${item.start} is not 7 days after ${previousStart}`);
		}
		previousStart = item.start;

		if ('week' in item) {
			if (item.week !== expectedWeek) errors.push(`${name}: expected week ${expectedWeek}`);
			expectedWeek++;
			if (item.buffer) {
				if (!item.end) errors.push(`${name}: buffer week needs an end date`);
			} else {
				if (!item.module) errors.push(`${name}: missing module`);
				if (!item.due) errors.push(`${name}: missing due date`);
				else if (item.due_moved ? daysBetween(item.start, item.due) !== 7 : daysBetween(item.start, item.due) !== 6) {
					errors.push(
						item.due_moved
							? `${name}: a moved deadline (${item.due}) must be the Monday after the week`
							: `${name}: due ${item.due} is not the Sunday of that week (to move it, add due_moved: <reason>)`,
					);
				}
			}
		} else if (daysBetween(item.start, item.end) !== 6) {
			errors.push(`${name}: end ${item.end} is not the Sunday of that week`);
		}
	}

	const { total, ...items } = data.points;
	const sum = Object.values(items).reduce((a, b) => a + b, 0);
	if (total !== 1000) errors.push(`points.total is ${total}, expected 1000`);
	if (sum !== total) errors.push(`point items add up to ${sum}, but points.total is ${total}`);
	const labelled = new Set<string>(pointGroups.flatMap((g) => g.items.map(([key]) => key)));
	for (const key of Object.keys(items)) if (!labelled.has(key)) errors.push(`points.${key} has no label in pointGroups`);
	for (const key of labelled) if (!(key in items)) errors.push(`pointGroups lists ${key}, which is not in schedule.yaml`);

	const ids = data.weeks.flatMap((w) => ('week' in w ? w.due_items.flatMap((d) => (d.id ? [d.id] : [])) : []));
	for (const id of new Set(ids)) if (ids.indexOf(id) !== ids.lastIndexOf(id)) errors.push(`due item id ${id} is used twice`);
	for (const key of Object.keys(items)) if (!ids.includes(key)) errors.push(`points.${key} has no due item with id: ${key}`);

	if (errors.length) throw new Error(`schedule.yaml is invalid:\n- ${errors.join('\n- ')}`);
	return data;
}

export const schedule = parseSchedule(raw);
export const weeks = schedule.weeks.filter((item): item is Week => 'week' in item);

/** Finds a due item by id, with its week. */
export function dueItem(id: string) {
	for (const week of weeks) {
		const item = week.due_items.find((d) => d.id === id);
		if (item) return { week, item };
	}
	throw new Error(`No due item with id "${id}" in schedule.yaml`);
}

/** Last day of a week: its Sunday (or the buffer week's end date). */
export const weekEnd = (w: Week) => w.end ?? addDays(w.start, 6);

function addDays(iso: string, days: number) {
	return new Date(toDate(iso).getTime() + days * DAY).toISOString().slice(0, 10);
}

/** Two-digit week id used in URLs: 3 -> "03". */
export const weekId = (week: number) => String(week).padStart(2, '0');

/** Week title used in the sidebar and page heading. */
export const weekTitle = (w: Week) => `Week ${w.week}: ${w.buffer ? 'Buffer week' : w.module}`;

/** "Mon, Jan 11" ({ year: true } adds ", 2027"; { weekday: false } gives "Jan 11"). */
export function formatDate(iso: string, { year = false, long = false, weekday = true } = {}) {
	return new Intl.DateTimeFormat('en-US', {
		timeZone: 'UTC',
		...(weekday ? { weekday: long ? 'long' : 'short' } : {}),
		month: long ? 'long' : 'short',
		day: 'numeric',
		...(year ? { year: 'numeric' } : {}),
	}).format(toDate(iso));
}

/** "Mon, Jan 11 – Sun, Jan 17, 2027" */
export const formatRange = (start: string, end: string) => `${formatDate(start)} – ${formatDate(end, { year: true })}`;

/** "11:59 PM ET", from due_time ("23:59 America/New_York"). */
export const dueTime = (() => {
	const [time, timeZone] = schedule.due_time.split(' ');
	const [h, m] = time.split(':').map(Number);
	const zone = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortGeneric' })
		.formatToParts(new Date())
		.find((p) => p.type === 'timeZoneName')?.value;
	return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'} ${zone}`;
})();

/** "Jan 11 – Jan 17", for tables. */
export const formatShortRange = (start: string, end: string) =>
	`${formatDate(start, { weekday: false })} – ${formatDate(end, { weekday: false })}`;

/** "Sunday, January 17 at 11:59 PM ET" */
export const formatDeadline = (iso: string) => `${formatDate(iso, { long: true })} at ${dueTime}`;

/** Link that respects the site base path: href('/weeks/01/') -> '/isba471/weeks/01/'. */
export const href = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

export type Track = 'both' | 'individual' | 'team';

/** Which track a due item belongs to, from its "Team track:" / "Individual track:" prefix. */
export function trackOf(item: string): Track {
	if (/^team track:/i.test(item)) return 'team';
	if (/^individual track:/i.test(item)) return 'individual';
	return 'both';
}
