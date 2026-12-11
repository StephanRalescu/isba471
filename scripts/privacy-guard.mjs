// Privacy guard (CLAUDE.md rule 1): this repo is published on the public internet.
//
//   npm run guard        source files: fails on `visibility: private` frontmatter, or on the
//                        answer-key or instructor-only markers.
//   npm run guard:dist   built site (after the build): fails on those markers or on a
//                        VERIFY-STUDIO note in the output, or if dist/ is over 900 MB.
//                        Optional directory argument: node scripts/privacy-guard.mjs --dist <dir>
import { fileURLToPath } from 'node:url';
import { scanDist, scanSource } from './guard-lib.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const [mode, dir] = process.argv.slice(2);
const dist = mode === '--dist';

const problems = dist ? scanDist(dir ?? fileURLToPath(new URL('../dist/', import.meta.url))) : scanSource(root);

if (problems.length) {
	console.error(
		dist
			? 'Built-site check failed. This must not be published:\n'
			: 'Privacy guard failed. These files must not be in the public repo:\n',
	);
	for (const p of problems) console.error(`  ${p}`);
	process.exit(1);
}
console.log(dist ? 'Built-site check passed (markers, 900 MB budget).' : 'Privacy guard passed.');
