// axe check of every built page, in normal and Canvas embed (?embed=1) modes.
// Fails on any WCAG 2.1 A/AA violation. Pages are discovered from dist/.
import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const dist = join(import.meta.dirname, '..', 'dist');

function htmlFiles(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return htmlFiles(path);
		return entry.name.endsWith('.html') ? [path] : [];
	});
}

// dist/index.html -> "", dist/week/01/index.html -> "week/01/", dist/404.html -> "404.html"
const pages = htmlFiles(dist).map((file) =>
	relative(dist, file).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1'),
);

for (const page of pages) {
	for (const mode of ['', '?embed=1']) {
		test(`/${page}${mode}`, async ({ page: browserPage }) => {
			await browserPage.goto(page + mode);
			const results = await new AxeBuilder({ page: browserPage })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
				.analyze();
			const summary = results.violations.map(
				(v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.map((n) => n.target.join(' ')).join('\n  ')}`,
			);
			expect(summary, summary.join('\n')).toEqual([]);
		});
	}
}
