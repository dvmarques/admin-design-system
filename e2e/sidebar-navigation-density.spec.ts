import { expect, test, type Locator, type Page } from '@playwright/test';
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
		await expect(group).toHaveAccessibleName('Formulários');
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

async function openDensityPreview(page: Page, layout: string, theme: string) {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page
		.context()
		.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
	await page.goto(`/catalogo-shell?density=${layout}&theme=${theme}`);
	const sidebar = page.getByRole('navigation', { name: 'Navegação de densidade' });
	await expect(sidebar).toBeVisible();
	await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
	await waitForHydration(page.getByRole('button', { name: 'Alternar destino ativo' }));
	return sidebar;
}

function selectionGeometry(control: Locator) {
	return control.evaluate((element) => {
		const rect = element.getBoundingClientRect();
		const icon = element.querySelector('.ads-sidebar-icon')!.getBoundingClientRect();
		const style = getComputedStyle(element);
		return {
			width: rect.width,
			height: rect.height,
			center: rect.x + rect.width / 2,
			iconCenter: icon.x + icon.width / 2,
			background: style.backgroundColor,
			color: style.color,
			indicator: style.boxShadow,
			radius: style.borderRadius,
		};
	});
}

for (const layout of ['standard', 'sidebar-header'] as const) {
	for (const theme of ['light', 'dark'] as const) {
		for (const scrollbarWidth of [0, 16] as const) {
			test(`geometria equivalente: ${layout}, ${theme}, scrollbar ${scrollbarWidth}px`, async ({
				page,
			}) => {
				const sidebar = await openDensityPreview(page, layout, theme);
				await page.addStyleTag({
					content: `.ads-admin-shell-sidebar { overflow-y: scroll; }
						.ads-admin-shell-sidebar::-webkit-scrollbar { width: ${scrollbarWidth}px; }`,
				});
				const group = sidebar.locator('summary[title="Formulários"]');
				const inactiveGroup = sidebar.locator('summary[title="Dados"]');
				const link = sidebar.getByRole('link', { name: 'Visão geral' });
				await expect(group).toHaveAccessibleName('Formulários');
				await expect(group).not.toHaveAttribute('aria-current');
				await expect(group.locator('..')).toHaveAttribute('data-active', 'true');
				const groupGeometry = await selectionGeometry(group);
				expect(groupGeometry.width).toBeGreaterThanOrEqual(44);
				expect(groupGeometry.height).toBeGreaterThanOrEqual(44);
				expect(groupGeometry.indicator).not.toBe('none');
				expect((await selectionGeometry(inactiveGroup)).background).not.toBe(
					groupGeometry.background,
				);
				await page.getByRole('button', { name: 'Alternar destino ativo' }).click();
				await expect(link).toHaveAttribute('aria-current', 'page');
				await expect(group.locator('..')).not.toHaveAttribute('data-active');
				const linkGeometry = await selectionGeometry(link);
				expect(groupGeometry.width).toBeCloseTo(linkGeometry.width, 1);
				expect(groupGeometry.height).toBeCloseTo(linkGeometry.height, 1);
				expect(groupGeometry.center).toBeCloseTo(linkGeometry.center, 1);
				expect(groupGeometry.iconCenter).toBeCloseTo(linkGeometry.iconCenter, 1);
				expect(groupGeometry.background).toBe(linkGeometry.background);
				expect(groupGeometry.color).toBe(linkGeometry.color);
				expect(groupGeometry.indicator).toBe(linkGeometry.indicator);
				expect(groupGeometry.radius).toBe(linkGeometry.radius);
				await page.keyboard.press('Tab');
				await group.focus();
				await expect(group).toBeFocused();
				await expect(group).toHaveCSS('outline-style', 'solid');
			});
		}

		test(`snapshot compacto: ${layout}, ${theme}`, async ({ page }) => {
			const sidebar = await openDensityPreview(page, layout, theme);
			await expect(sidebar.locator('details[data-active="true"]')).toHaveCount(1);
			await expect(sidebar).toHaveScreenshot(`navigation-density-${layout}-${theme}.png`);
		});
	}
}
