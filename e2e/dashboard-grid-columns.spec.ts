import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './axe';

for (const theme of ['light', 'dark'] as const) {
	test(`dashboard com três colunas acompanha o container em ${theme}`, async ({ page }) => {
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
		await page.setViewportSize({ width: 1800, height: 1000 });
		await page.goto('/catalogo/dashboard-grid');
		const grid = page.getByTestId('dashboard-three-columns');
		const items = grid.locator('.ads-dashboard-grid-items');
		const cards = items.locator('.ads-metric-card');
		const panel = grid.getByRole('region', { name: 'Resumo das filas' });
		await expect(cards).toHaveCount(3);
		for (const [width, count] of [
			[320, 1],
			[639, 1],
			[640, 2],
			[767, 2],
			[768, 3],
			[1024, 3],
		]) {
			await grid.evaluate((el, width) => {
				el.style.width = `${width}px`;
			}, width);
			await expect
				.poll(() =>
					items.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
				)
				.toBe(count);
			const panelWidth = await panel.evaluate((el) => el.getBoundingClientRect().width);
			expect(panelWidth).toBeCloseTo(width, 0);
			const positions = await cards.evaluateAll((elements) =>
				elements.map((el) => {
					const rect = el.getBoundingClientRect();
					return { x: rect.x, y: rect.y };
				}),
			);
			for (let index = 0; index < positions.length; index++) {
				if (index % count === 0 && index > 0) {
					expect(positions[index].y).toBeGreaterThan(positions[index - 1].y);
				} else if (index > 0) {
					expect(positions[index].y).toBe(positions[index - 1].y);
					expect(positions[index].x).toBeGreaterThan(positions[index - 1].x);
				}
			}
		}
		await grid.evaluate((el) => {
			el.style.removeProperty('width');
		});
		await expectNoAxeViolations(page);
	});
}
