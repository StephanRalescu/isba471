// Checks WCAG contrast for every text/background pair the theme uses.
// Reads hex values from src/styles/theme.css; exits 1 if any pair fails.
// Run: npm run contrast
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');

// Collect `--name: #hex;` from a CSS block whose selector matches exactly.
function block(selector) {
	const vars = {};
	const re = new RegExp(`(^|\\n)${selector.replace(/[[\]']/g, '\\$&')} \\{([^}]*)\\}`, 'g');
	for (const m of css.matchAll(re)) {
		for (const [, name, hex] of m[2].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)) vars[name] = hex;
	}
	return vars;
}

function luminance(hex) {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

const dark = block(':root');
const light = { ...dark, ...block(":root[data-theme='light']") };

// Starlight's semantic roles, resolved per theme (see @astrojs/starlight/style/props.css).
const roles = {
	dark: {
		text: 'sl-color-gray-2', heading: 'sl-color-white', muted: 'sl-color-gray-3',
		accentText: 'sl-color-accent-high', invert: 'sl-color-accent-low', bgAccent: 'sl-color-accent-high',
		bg: 'sl-color-black', nav: 'sl-color-gray-6', sidebar: 'sl-color-gray-6', code: 'sl-color-gray-5',
	},
	light: {
		text: 'sl-color-gray-2', heading: 'sl-color-white', muted: 'sl-color-gray-3',
		accentText: 'sl-color-accent', invert: 'sl-color-black', bgAccent: 'sl-color-accent',
		bg: 'sl-color-black', nav: 'sl-color-gray-7', sidebar: 'sl-color-black', code: 'sl-color-gray-6',
	},
};

// [foreground role, background role, minimum ratio]
const pairs = [
	['text', 'bg', 4.5], ['text', 'nav', 4.5], ['text', 'sidebar', 4.5], ['text', 'code', 4.5],
	['heading', 'bg', 4.5], ['heading', 'nav', 4.5],
	['muted', 'bg', 4.5], ['muted', 'nav', 4.5], ['muted', 'sidebar', 4.5],
	['accentText', 'bg', 4.5], ['accentText', 'nav', 4.5], ['accentText', 'sidebar', 4.5],
	['invert', 'bgAccent', 4.5],
];

let failed = 0;
for (const [theme, vars] of [['dark', dark], ['light', light]]) {
	for (const [fg, bg, min] of pairs) {
		const a = vars[roles[theme][fg]];
		const b = vars[roles[theme][bg]];
		const r = ratio(a, b);
		const ok = r >= min;
		if (!ok) failed++;
		console.log(`${ok ? 'pass' : 'FAIL'}  ${theme.padEnd(5)} ${fg.padEnd(10)} ${a} on ${bg.padEnd(8)} ${b}  ${r.toFixed(2)}:1 (min ${min})`);
	}
}
// Course tokens used directly by components.
for (const [fg, bg] of [['gold-text', 'panel'], ['gold-text', 'bg'], ['gold', 'black'], ['ink', 'bg'], ['muted', 'bg'], ['muted', 'panel']]) {
	const r = ratio(dark[fg], dark[bg]);
	const ok = r >= 4.5;
	if (!ok) failed++;
	console.log(`${ok ? 'pass' : 'FAIL'}  token --${fg} ${dark[fg]} on --${bg} ${dark[bg]}  ${r.toFixed(2)}:1 (min 4.5)`);
}
process.exit(failed ? 1 : 0);
