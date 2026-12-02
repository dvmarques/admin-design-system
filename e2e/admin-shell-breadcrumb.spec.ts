import { expect, test } from '@playwright/test';

for (const layout of ['standard', 'sidebar-header'] as const) {
	for (const theme of ['light', 'dark'] as const) {
		test(`breadcrumb persistente: ${layout}, ${theme}`, async ({ page }) => {
			await page.setViewportSize({ width: 1280, height: 800 });
			await page.goto(`/catalogo-shell?breadcrumb=${layout}&theme=${theme}&detail=1`);
			const header = page.locator('.ads-admin-shell-header');
			const main = page.getByRole('main');
			const strip = page.locator('.ads-admin-shell-breadcrumb');
			const trail = page.getByRole('navigation', { name: 'Trilha de navegação' });
			await expect(trail.locator('[aria-current="page"]')).toHaveText('Detalhe do cliente');
			await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
			await expect(main).toHaveCount(1);
			await expect(header).toHaveCSS('box-shadow', 'none');
			await expect(strip).not.toHaveCSS('box-shadow', 'none');

			const aligned = async () => {
				const headerBox = (await header.boundingBox())!;
				const mainBox = (await main.boundingBox())!;
				const stripBox = (await strip.boundingBox())!;
				return (
					Math.abs(stripBox.y - (headerBox.y + headerBox.height)) <= 1 &&
					Math.abs(stripBox.x - mainBox.x) <= 1
				);
			};
			await expect.poll(aligned).toBe(true);
			await main.evaluate((element) => element.scrollTo(0, 500));
			await expect.poll(aligned).toBe(true);
			await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
			await page.getByRole('button', { name: 'Recolher barra lateral' }).click();
			await expect.poll(aligned).toBe(true);
			await expect(page.getByRole('contentinfo')).toBeInViewport();

			await page.setViewportSize({ width: 320, height: 800 });
			await header.evaluate((element) => {
				element.style.minHeight = '9rem';
			});
			await page.evaluate(() => window.scrollTo(0, 500));
			await expect.poll(aligned).toBe(true);
			await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
			expect(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
				),
			).toBe(true);
			const trigger = page.getByRole('button', { name: 'Abrir navegação' });
			await trigger.click();
			await expect(page.getByRole('dialog')).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(trigger).toBeFocused();

			const link = trail.getByRole('link', { name: 'Clientes' });
			await link.focus();
			await expect(link).toBeFocused();
			await link.click();
			await expect(trail.locator('[aria-current="page"]')).toHaveText('Clientes');
			await page.getByRole('link', { name: 'Abrir detalhe' }).click();
			await expect(trail.locator('[aria-current="page"]')).toHaveText('Detalhe do cliente');
		});
	}
}
