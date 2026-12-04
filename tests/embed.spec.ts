// Canvas embed mode (?embed=1): chrome hidden, content fits the Canvas frame,
// internal links stay in embed mode, and "Open full page" leaves it.
import { test, expect } from '@playwright/test';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'light', 'behaviour tests run once'));

test('normal mode shows the site chrome and no "Open full page" link', async ({ page }) => {
	await page.goto('weeks/03/');
	await expect(page.locator('header.header')).toBeVisible();
	await expect(page.getByRole('link', { name: /Open full page/ })).toHaveCount(0);
});

test('embed mode hides the chrome and fits a Canvas-width frame', async ({ page }) => {
	await page.setViewportSize({ width: 820, height: 900 });
	await page.goto('weeks/03/?embed=1');
	await expect(page.locator('html')).toHaveAttribute('data-embed', '');
	for (const chrome of ['header.header', 'nav.sidebar', '.right-sidebar-container', '.pagination-links']) {
		await expect(page.locator(chrome)).toBeHidden();
	}
	await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
	const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
	expect(overflow).toBeLessThanOrEqual(0);
});

test('embed mode keeps ?embed=1 on internal links; "Open full page" drops it', async ({ page }) => {
	await page.goto('schedule/?embed=1');
	const week = page.locator('.schedule a').first();
	await expect(week).toHaveAttribute('href', /\/isba471\/weeks\/01\/\?embed=1$/);
	await week.click();
	await expect(page).toHaveURL(/weeks\/01\/\?embed=1$/);
	await expect(page.locator('header.header')).toBeHidden();

	const full = page.getByRole('link', { name: /Open full page/ });
	await expect(full).toHaveAttribute('target', '_blank');
	await expect(full).toHaveAttribute('href', /\/isba471\/weeks\/01\/$/);
});
