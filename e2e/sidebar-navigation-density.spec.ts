import { expect, test } from '@playwright/test';
import { waitForHydration } from './hydration';

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

for (const theme of ['light', 'dark'] as const) {
	test(`densidade e grupo ativo na sidebar recolhida: ${theme}`, async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
		await page.goto('/catalogo/input');
		const toggle = page.getByRole('button', { name: 'Recolher barra lateral' });
		await waitForHydration(toggle);
		const nav = page.locator('.ads-admin-shell-sidebar-desktop .demo-navigation');
		const group = nav.locator('details[data-active="true"] > summary');
		await expect(group).toHaveAttribute('aria-label', 'Formulários');
		await expect(group).not.toHaveAttribute('aria-current', 'page');
		await expect(nav).toHaveAttribute('data-collapsed-density', 'compact');
		const expandedGap = await nav.evaluate((el) => getComputedStyle(el).rowGap);
		const expandedBackground = await group.evaluate((el) => getComputedStyle(el).backgroundColor);
		await toggle.click();
		await expect(nav.locator('details[data-active="true"]')).toHaveCount(1);
		const compactGap = await nav.evaluate((el) => parseFloat(getComputedStyle(el).rowGap));
		expect(compactGap).toBeLessThan(parseFloat(expandedGap));
		expect((await group.boundingBox())!.height).toBeGreaterThanOrEqual(44);
		expect(await group.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(
			expandedBackground,
		);
		await group.focus();
		await expect(group).toBeFocused();
		await group.press('Enter');
		await expect(toggle).toBeVisible();
		await expect(group).toBeFocused();
		await expect(nav.locator('a[aria-current="page"]')).toBeVisible();
		await expect(nav).toHaveCSS('row-gap', expandedGap);

		await page.setViewportSize({ width: 390, height: 844 });
		await page.getByRole('button', { name: 'Abrir navegação' }).click();
		const mobileNav = page.getByRole('dialog').locator('.demo-navigation');
		await expect(mobileNav).toHaveCSS('row-gap', expandedGap);
		await expect(mobileNav.locator('a[aria-current="page"]')).toBeVisible();
	});
}
