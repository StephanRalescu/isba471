/**
 * rehype plugin: wraps every Markdown table in a scroll container that keyboard
 * users can reach (WCAG 2.1.1). Without it, a table wider than the page scrolls
 * but can't be scrolled with the keyboard (axe: scrollable-region-focusable).
 *
 * <div class="table-scroll" role="region" tabindex="0" aria-label="Table: {nearest heading}">
 */
const text = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(text).join(''));

export default function rehypeTableScroll() {
	return (tree) => {
		let heading = '';
		const visit = (node) => {
			if (!node.children) return;
			node.children = node.children.map((child) => {
				if (child.type === 'element' && /^h[1-6]$/.test(child.tagName)) heading = text(child).trim();
				if (child.type === 'element' && child.tagName === 'table') {
					return {
						type: 'element',
						tagName: 'div',
						properties: {
							className: ['table-scroll'],
							role: 'region',
							tabIndex: 0,
							ariaLabel: heading ? `Table: ${heading}` : 'Table',
						},
						children: [child],
					};
				}
				visit(child);
				return child;
			});
		};
		visit(tree);
	};
}
