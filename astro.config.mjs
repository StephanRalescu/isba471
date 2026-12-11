// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { weeks, weekId, weekTitle } from './src/lib/schedule.ts';
import rehypeTableScroll from './src/plugins/rehype-table-scroll.mjs';

// Published at https://stephanralescu.github.io/isba471/ (GitHub Pages project site).
// Every internal link must respect `base`.
const base = '/isba471';

// Canvas embed mode (?embed=1): inlined in <head> so the site chrome never flashes.
const embedScript = readFileSync(new URL('./src/embed.js', import.meta.url), 'utf8').replace('__BASE__', `${base}/`);

export default defineConfig({
	site: 'https://stephanralescu.github.io',
	base,
	markdown: { rehypePlugins: [rehypeTableScroll] },
	integrations: [
		starlight({
			title: 'ISBA 471',
			description: 'Agentic AI Workflow Design & Development, NKU, Spring 2027.',
			customCss: ['./src/styles/theme.css'],
			head: [{ tag: 'script', content: embedScript }],
			sidebar: [
				{ label: 'Home', link: '/' },
				{ label: 'Schedule', link: '/schedule/' },
				{ label: 'Syllabus', link: '/syllabus/' },
				{ label: 'Course project', link: '/project/' },
				{ label: 'Assignments', items: [{ label: 'Minor 1', link: '/assignments/minor-1/' }] },
				{
					label: 'Weeks',
					items: weeks.map((w) => ({ label: weekTitle(w), link: `/weeks/${weekId(w.week)}/` })),
				},
				{ label: 'Labs', items: [
						{ label: 'Week 3: BPMN drills', link: '/labs/bpmn-drills/' },
						{ label: 'Week 4: First executable workflow', link: '/labs/lab-2-first-workflow/' },
					],
				},
				{ label: 'Accessibility', link: '/accessibility/' },
			],
		}),
	],
});
