// Checks behind the privacy guard (scripts/privacy-guard.mjs), kept separate so tests can call them.
// Markers are assembled from parts so these files don't trip their own checks.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const join2 = (parts) => parts.join(' ');
export const SOURCE_MARKERS = [join2(['ANSWER', 'KEY']), join2(['INSTRUCTOR', 'ONLY'])];
export const DIST_MARKERS = [...SOURCE_MARKERS, ['VERIFY', 'STUDIO'].join('-')];
export const MAX_DIST_BYTES = 900 * 1024 * 1024; // GitHub Pages caps a site at 1 GB

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', '.astro', 'test-results', 'playwright-report']);
const privateFrontmatter = /^visibility:\s*["']?private["']?\s*$/m;

function* files(dir, skip) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) {
			if (!skip.has(entry.name)) yield* files(path, skip);
		} else {
			yield path;
		}
	}
}

// Text content of a file, or null for a binary file.
function text(path) {
	const buf = readFileSync(path);
	return buf.subarray(0, 8000).includes(0) ? null : buf.toString('utf8');
}

/** Source files: no instructor-only markers, no `visibility: private` frontmatter. */
export function scanSource(root) {
	const problems = [];
	for (const path of files(root, SKIP_DIRS)) {
		const content = text(path);
		if (content === null) continue;
		const rel = relative(root, path);
		for (const marker of SOURCE_MARKERS) if (content.includes(marker)) problems.push(`${rel}: contains "${marker}"`);
		const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
		if (frontmatter && privateFrontmatter.test(frontmatter[1])) problems.push(`${rel}: frontmatter says visibility: private`);
	}
	return problems;
}

/** Built site: none of the markers anywhere in the output, and the whole site within the size budget. */
export function scanDist(dist, maxBytes = MAX_DIST_BYTES) {
	const problems = [];
	let total = 0;
	for (const path of files(dist, new Set())) {
		total += statSync(path).size;
		const content = text(path);
		if (content === null) continue;
		for (const marker of DIST_MARKERS) {
			if (content.includes(marker)) problems.push(`${relative(dist, path)}: contains "${marker}"`);
		}
	}
	const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1);
	if (total > maxBytes) problems.push(`built site is ${mb(total)} MB, over the ${mb(maxBytes)} MB budget`);
	return problems;
}
