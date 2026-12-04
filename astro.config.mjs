// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { weeks, weekId, weekTitle } from './src/lib/schedule.ts';
import rehypeTableScroll from './src/plugins/rehype-table-scroll.mjs';

// Published at https://stephanralescu.github.io/isba471/ (GitHub Pages project site).
// Every internal link must respect `base`.
export default defineConfig({
	site: 'https://stephanralescu.github.io',
	base: '/isba471',
	markdown: { rehypePlugins: [rehypeTableScroll] },
	integrations: [
		starlight({
			title: 'ISBA 471',
			description: 'Agentic AI Workflow Design & Development, NKU, Spring 2027.',
			customCss: ['./src/styles/theme.css'],
			sidebar: [
				{ label: 'Home', link: '/' },
				{ label: 'Schedule', link: '/schedule/' },
				{ label: 'Syllabus', link: '/syllabus/' },
				{ label: 'Course project', link: '/project/' },
				{
					label: 'Weeks',
					items: weeks.map((w) => ({ label: weekTitle(w), link: `/weeks/${weekId(w.week)}/` })),
				},
			],
		}),
	],
});
