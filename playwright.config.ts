import { defineConfig, devices } from '@playwright/test';

// Accessibility tests run against the production build (`astro preview`),
// in light and dark colour schemes. Build first: npm run build
export default defineConfig({
	testDir: './tests',
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL: 'http://localhost:4322/isba471/',
	},
	projects: [
		{ name: 'light', use: { ...devices['Desktop Chrome'], colorScheme: 'light' } },
		{ name: 'dark', use: { ...devices['Desktop Chrome'], colorScheme: 'dark' } },
		// Narrow screen (and Canvas's content column): catches tables that overflow.
		{ name: 'narrow', use: { ...devices['Desktop Chrome'], colorScheme: 'light', viewport: { width: 390, height: 844 } } },
	],
	webServer: {
		// --ignore-lock keeps Astro in the foreground (it auto-backgrounds when run by an AI agent).
		command: 'npm run preview -- --port 4322 --ignore-lock',
		url: 'http://localhost:4322/isba471/',
		reuseExistingServer: !process.env.CI,
	},
});
