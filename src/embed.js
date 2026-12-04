/**
 * Embed mode for Canvas: any page with ?embed=1 hides the site chrome (header, sidebar,
 * table of contents, prev/next links), keeps embed mode on internal links, and adds an
 * "Open full page" link that opens the normal page in a new tab.
 * Runs inline in <head> (see astro.config.mjs), so the chrome never flashes.
 * The CSS lives in src/styles/theme.css under html[data-embed].
 */
(() => {
	if (new URLSearchParams(location.search).get('embed') !== '1') return;
	document.documentElement.setAttribute('data-embed', '');

	document.addEventListener('DOMContentLoaded', () => {
		const base = '__BASE__';
		for (const link of document.querySelectorAll('a[href]')) {
			const url = new URL(link.href, location.href);
			if (url.origin === location.origin && url.pathname.startsWith(base) && !link.hasAttribute('download')) {
				url.searchParams.set('embed', '1');
				link.href = url.href;
			}
		}

		const full = new URL(location.href);
		full.searchParams.delete('embed');
		const open = document.createElement('a');
		open.className = 'embed-full-page';
		open.href = full.href;
		open.target = '_blank';
		open.rel = 'noopener';
		open.innerHTML = 'Open full page<span class="sr-only"> (opens in a new tab)</span>';
		document.querySelector('main')?.prepend(open);
	});
})();
