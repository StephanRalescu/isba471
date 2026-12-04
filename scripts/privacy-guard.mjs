// Privacy guard (CLAUDE.md rule 1): this repo is published on the public internet.
// Fails if any file has `visibility: private` frontmatter, or contains the
// answer-key or instructor-only markers. Run: npm run guard
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skipDirs = new Set(['.git', 'node_modules', 'dist', '.astro', 'test-results', 'playwright-report']);

// The markers are assembled from parts so this file does not trip its own check.
const markers = [['ANSWER', 'KEY'], ['INSTRUCTOR', 'ONLY']].map((parts) => parts.join(' '));
const privateFrontmatter = /^visibility:\s*["']?private["']?\s*$/m;

function* files(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) {
			if (!skipDirs.has(entry.name)) yield* files(path);
		} else {
			yield path;
		}
	}
}

const problems = [];
for (const path of files(root)) {
	const buf = readFileSync(path);
	if (buf.subarray(0, 8000).includes(0)) continue; // binary file
	const text = buf.toString('utf8');
	const rel = relative(root, path);

	for (const marker of markers) {
		if (text.includes(marker)) problems.push(`${rel}: contains "${marker}"`);
	}
	const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (frontmatter && privateFrontmatter.test(frontmatter[1])) {
		problems.push(`${rel}: frontmatter says visibility: private`);
	}
}

if (problems.length) {
	console.error('Privacy guard failed. These files must not be in the public repo:\n');
	for (const p of problems) console.error(`  ${p}`);
	process.exit(1);
}
console.log('Privacy guard passed.');
