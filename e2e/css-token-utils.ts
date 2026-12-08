import type { Page } from '@playwright/test';

/** Resolve a public `--ads-*` token to the computed color Chrome would paint. */
export async function resolveTokenColor(page: Page, token: string, rootSelector: string = 'html') {
	return page.evaluate(
		({ variable, rootSelector: selector }) => {
			const root = document.querySelector(selector) ?? document.documentElement;
			const probe = document.createElement('span');
			probe.style.color = `var(${variable})`;
			root.appendChild(probe);
			const color = getComputedStyle(probe).color;
			probe.remove();
			return color;
		},
		{ variable: token, rootSelector },
	);
}
