// The built-site guard must fail on planted markers and on an over-budget site.
// Markers are assembled from parts so this file doesn't trip the source guard.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test, expect } from '@playwright/test';
import { scanDist } from '../scripts/guard-lib.mjs';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'light', 'script tests run once'));

const verify = ['VERIFY', 'STUDIO'].join('-');
const answerKey = ['ANSWER', 'KEY'].join(' ');
let dir: string;

test.beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), 'isba471-guard-'));
	writeFileSync(join(dir, 'index.html'), '<h1>Clean page</h1>');
});
// Skipped profiles never create the folder, so only clean up when there is one.
test.afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

test('a clean built site passes', () => {
	expect(scanDist(dir)).toEqual([]);
});

test('a planted VERIFY-STUDIO comment fails the check, and the CLI exits non-zero', () => {
	writeFileSync(join(dir, 'leak.html'), `<p>Hi</p><!-- ${verify}: P1 -->`);
	expect(scanDist(dir).join('\n')).toContain('leak.html');

	const run = spawnSync('node', ['scripts/privacy-guard.mjs', '--dist', dir], { encoding: 'utf8' });
	expect(run.status).toBe(1);
	expect(run.stderr).toContain(verify);
});

test('a planted answer-key marker fails the check', () => {
	writeFileSync(join(dir, 'key.html'), `<p>${answerKey}</p>`);
	expect(scanDist(dir).join('\n')).toContain(answerKey);
});

test('a site over the size budget fails the check', () => {
	writeFileSync(join(dir, 'big.bin'), Buffer.alloc(2048));
	expect(scanDist(dir, 1024).join('\n')).toContain('over the');
});
