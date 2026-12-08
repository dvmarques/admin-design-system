import type { Page } from '@playwright/test';

/** Resolve a public `--ads-*` token to the computed color Chrome would paint. */
export async function resolveTokenColor(page: Page, token: string) {
	return page.evaluate((variable) => {
		const probe = document.createElement('span');
		probe.style.color = `var(${variable})`;
		document.body.appendChild(probe);
		const color = getComputedStyle(probe).color;
		probe.remove();
		return color;
	}, token);
}
