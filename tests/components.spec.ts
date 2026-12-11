// Behaviour of the interactive components, on the /components/ gallery page.
// Runs once (light project); the axe checks in a11y.spec.ts cover every project.
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'light', 'behaviour tests run once'));

test.beforeEach(async ({ page }) => {
	page.on('pageerror', (error) => {
		throw error;
	});
	await page.goto('components/');
});

test('ThisWeek: ticks are kept after a reload (keyboard)', async ({ page }) => {
	const box = page.locator('.this-week input[type="checkbox"]').first();
	await box.focus();
	await page.keyboard.press('Space');
	await expect(box).toBeChecked();
	await page.reload();
	await expect(box).toBeChecked();
});

test('TrackToggle: hides the other track and remembers the choice across pages', async ({ page }) => {
	const team = page.locator('.this-week li[data-track="team"]').first();
	await expect(team).toBeVisible();
	await page.getByRole('radio', { name: 'Individual track' }).check();
	await expect(team).toBeHidden();
	await expect(page.locator('.this-week li[data-track="individual"]').first()).toBeVisible();

	await page.goto('schedule/');
	await expect(page.getByRole('radio', { name: 'Individual track' })).toBeChecked();
	await expect(page.locator('.schedule li[data-track="team"]').first()).toBeHidden();
});

test('SelfCheck: gives feedback in words, not colour alone', async ({ page }) => {
	const check = page.locator('.self-check');
	const feedback = check.locator('.feedback');
	await check.getByRole('button', { name: 'Check answer' }).click();
	await expect(feedback).toHaveText('Choose an answer first.');
	await check.getByLabel('Task').check();
	await check.getByRole('button', { name: 'Check answer' }).click();
	await expect(feedback).toContainText('Not quite.');
	await check.getByLabel('Exclusive gateway').check();
	await check.getByRole('button', { name: 'Check answer' }).click();
	await expect(feedback).toContainText('Correct.');
});

test('Worksheet: answers persist and export as JSON', async ({ page }) => {
	const sheet = page.locator('.worksheet');
	await sheet.getByLabel('Your name').fill('Sample Student');
	await sheet.getByLabel(/Name one process/).fill('Grocery shopping');
	await page.reload();
	await expect(sheet.getByLabel(/Name one process/)).toHaveValue('Grocery shopping');

	const [download] = await Promise.all([
		page.waitForEvent('download'),
		sheet.getByRole('button', { name: 'Export JSON' }).click(),
	]);
	expect(download.suggestedFilename()).toBe('sample-answers.json');
	const data = JSON.parse(readFileSync((await download.path())!, 'utf8'));
	expect(data.name).toBe('Sample Student');
	expect(data.answers[0]).toMatchObject({ id: 'q1', answer: 'Grocery shopping' });
	await expect(sheet.getByRole('status')).toContainText('Upload it to Canvas');
});

test('BpmnViewer: renders, keeps the bpmn.io watermark, zooms by keyboard', async ({ page }) => {
	const figure = page.locator('figure.bpmn');
	const svg = figure.locator('.bpmn-canvas svg').first();
	await expect(svg).toBeVisible();
	await expect(svg).toHaveAttribute('role', 'img');
	await expect(svg).toHaveAccessibleName(/Sample: request approval/);
	await expect(figure.locator('.bjs-powered-by')).toBeVisible();

	const viewport = figure.locator('.viewport').first();
	const transform = () => viewport.getAttribute('transform');
	let before = await transform();
	await figure.getByRole('button', { name: 'Zoom in' }).focus();
	await page.keyboard.press('Enter');
	await expect.poll(transform).not.toBe(before);

	// The label promises Ctrl/Cmd + arrow keys move the view: check that it's true.
	before = await transform();
	await svg.focus();
	await page.keyboard.press('ControlOrMeta+ArrowRight');
	await expect.poll(transform).not.toBe(before);
	await expect(figure).toContainText('the No path leads to');
});

test('CourseVideo: placeholder plus a transcript from the VTT', async ({ page }) => {
	const video = page.locator('.course-video').first();
	await expect(video).toContainText('Video coming soon.');
	await video.locator('summary').click();
	const paragraphs = video.locator('details p');
	await expect(paragraphs).toHaveCount(2);
	await expect(paragraphs.first()).toContainText('This is a sample transcript.');
});

test('GatewaySim (Week 3): exclusive, parallel and inclusive rules', async ({ page }) => {
	await page.goto('weeks/03/');
	const [xor, and, or] = await page.locator('.gateway-sim').all();
	const taken = (sim: typeof xor) => sim.locator('li[data-taken="true"] .gs-label').allTextContents();

	expect(await taken(xor)).toEqual(['Place order without approval']); // default path
	await xor.getByLabel('Amount is over $1,000').check();
	expect(await taken(xor)).toEqual(['Get manager approval']);
	await expect(xor.locator('.gs-summary')).toContainText('Taken: Get manager approval.');

	expect(await taken(and)).toHaveLength(3); // parallel: every path

	expect(await taken(or)).toEqual(['Mail a letter']);
	await or.getByLabel('Customer opted in to email').check();
	await or.getByLabel('Customer opted in to text messages').check();
	expect(await taken(or)).toEqual(['Send email', 'Send text message']);
	await expect(or.locator('li').first()).toContainText('taken');

	await expect(page.locator('figure.bpmn .bjs-powered-by')).toHaveCount(4);
});

test('BpmnStepper (Week 4 defect hunt): steps by keyboard, outlines elements, explains in text', async ({ page }) => {
	await page.goto('weeks/04/');
	const stepper = page.locator('figure.bpmn').filter({ has: page.locator('.bpmn-steps') });
	await expect(stepper.locator('.bjs-powered-by')).toBeVisible();
	const count = stepper.locator('.bpmn-step-count');
	const text = stepper.locator('.bpmn-step-text');
	const prev = stepper.getByRole('button', { name: 'Previous' });
	const next = stepper.getByRole('button', { name: 'Next' });

	await expect(prev).toBeDisabled();
	await next.focus();
	await page.keyboard.press('Enter');
	await expect(count).toHaveText('Step 1 of 6');
	await expect(text).toContainText('Defect 1');
	const outlined = (id: string) => stepper.locator(`[data-element-id="${id}"].bpmn-highlight`);
	await expect(outlined('Sheet').first()).toBeAttached();

	await page.keyboard.press('Enter');
	await expect(count).toHaveText('Step 2 of 6');
	await expect(outlined('NoticeC').first()).toBeAttached();
	await expect(outlined('Sheet')).toHaveCount(0); // previous outline removed
	await prev.click();
	await expect(text).toContainText('Defect 1');
});

test('Assignment page (Minor 1): due date, points and rubric come from schedule.yaml', async ({ page }) => {
	await page.goto('assignments/minor-1/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minor 1: BPMN model from business rules');
	await expect(page.locator('main')).toContainText('Sunday, February 7 at 11:59 PM ET');
	await expect(page.locator('main')).toContainText('Points: 100');
	const points = await page.locator('table tbody tr td:nth-child(2)').allTextContents();
	expect(points.map(Number).reduce((a, b) => a + b, 0)).toBe(100);
});
