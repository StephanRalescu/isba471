// Internal link check: every href/src in the built site (dist/) that points inside
// the site must resolve to a file, and every #fragment to an id on that page.
// External links are not fetched (no network). Run after `npm run build`: npm run links
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const base = '/isba471/';
const site = 'https://stephanralescu.github.io';

const pages = [];
const walk = (dir) =>
	readdirSync(dir).forEach((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) walk(path);
		else if (name.endsWith('.html')) pages.push(path);
	});
walk(dist);

const ids = new Map(); // file -> Set of ids
const idsOf = (file) => {
	if (!ids.has(file)) {
		const html = readFileSync(file, 'utf8');
		ids.set(file, new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map((m) => m[1])));
	}
	return ids.get(file);
};

// Map a site path ("/isba471/weeks/01/") to a file in dist/, or null.
function resolve(pathname) {
	const rel = decodeURIComponent(pathname.slice(base.length));
	for (const candidate of [rel, join(rel, 'index.html'), `${rel}.html`]) {
		const file = join(dist, candidate);
		if (existsSync(file) && statSync(file).isFile()) return file;
	}
	return null;
}

const broken = [];
for (const page of pages) {
	let html = readFileSync(page, 'utf8');
	// Starlight gives the 404 page a canonical URL (/404/) that is never served: not a link.
	if (relative(dist, page) === '404.html') html = html.replace(/<link rel="canonical"[^>]*>/, '');
	const pageUrl = new URL(`${base}${relative(dist, page).split('\\').join('/')}`, site);
	for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
		const value = raw.replace(/&amp;/g, '&');
		if (!value || /^(mailto|tel|data|javascript):/.test(value)) continue;
		const url = new URL(value, pageUrl);
		if (url.origin !== site) continue; // external: not checked
		const where = `${relative(dist, page)}: ${value}`;
		if (!url.pathname.startsWith(base)) {
			broken.push(`${where} (outside ${base}: missing base path?)`);
			continue;
		}
		const file = resolve(url.pathname);
		if (!file) {
			broken.push(`${where} (no such file)`);
			continue;
		}
		const hash = decodeURIComponent(url.hash.slice(1));
		if (hash && file.endsWith('.html') && !idsOf(file).has(hash)) broken.push(`${where} (no id "${hash}")`);
	}
}

if (broken.length) {
	console.error(`Broken internal links (${broken.length}):\n`);
	for (const b of broken) console.error(`  ${b}`);
	process.exit(1);
}
console.log(`Link check passed: ${pages.length} pages.`);
