import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './axe';

for (const theme of ['light', 'dark'] as const) {
	test(`AdsLink: compiled styles and routing in ${theme}`, async ({ page }) => {
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
		await page.goto('/exemplos/integracao');
		await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
		const serverLink = page.getByRole('link', { name: 'Exemplo de links de texto' });
		await expect(serverLink).toHaveClass('ads-link');
		await expect(serverLink).toHaveCSS('text-decoration-line', 'underline');
		await serverLink.focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/catalogo\/link/);
		await expect(page.getByRole('heading', { name: 'AdsLink', level: 1 })).toBeVisible();
		const region = page.getByRole('region', { name: 'Demonstração interativa' });
		const link = region.getByRole('link', { name: 'Consultar preferências' });
		await expect(link).toHaveCSS('text-decoration-line', 'underline');
		await expectNoAxeViolations(page);
		await page.setViewportSize({ width: 390, height: 900 });
		await expect(link).toBeVisible();
		await link.focus();
		await page.keyboard.press('Tab');
		await page.keyboard.press('Shift+Tab');
		await expect(link).toBeFocused();
		await expect(link).toHaveCSS('outline-style', 'solid');
		await link.hover();
		await expect(link).toHaveCSS('text-decoration-line', 'underline');
		await region.evaluate((element) => {
			(element as HTMLElement).style.setProperty('--ads-link-color', 'rgb(12, 34, 56)');
		});
		await expect(link).toHaveCSS('color', 'rgb(12, 34, 56)');
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/preferencias/);
	});
}

test('AdsLink honors contrast and forced-colors preferences', async ({ page }) => {
	await page.emulateMedia({ contrast: 'more', forcedColors: 'active' });
	await page.goto('/catalogo/link');
	const link = page.getByRole('link', { name: 'Consultar clientes' });
	await expect(link).toHaveCSS('text-decoration-line', 'underline');
	await link.focus();
	await page.keyboard.press('Tab');
	await page.keyboard.press('Shift+Tab');
	await expect(link).toBeFocused();
	await expect(link).toHaveCSS('outline-style', 'solid');
});
