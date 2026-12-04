// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Published at https://stephanralescu.github.io/isba471/ (GitHub Pages project site).
// Every internal link must respect `base`.
export default defineConfig({
	site: 'https://stephanralescu.github.io',
	base: '/isba471',
	integrations: [
		starlight({
			title: 'ISBA 471',
			description: 'Agentic AI Workflow Design & Development, NKU, Spring 2027.',
			customCss: ['./src/styles/theme.css'],
		}),
	],
});
