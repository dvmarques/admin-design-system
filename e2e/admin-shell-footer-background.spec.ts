import { expect, test } from '@playwright/test';
import { resolveTokenColor } from './css-token-utils.js';
import { waitForHydration } from './hydration';

const customSidebarToken = '--ads-e2e-sidebar-custom';

for (const theme of ['light', 'dark'] as const) {
	test(`superfície da sidebar junto ao footer (${theme})`, async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 420 });
		await page.goto(`/catalogo-shell?theme=${theme}`);
		await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

		const shell = page.locator('.ads-admin-shell');
		const aside = shell.locator('.ads-admin-shell-sidebar-desktop');
		const nav = aside.locator('.ads-admin-shell-sidebar');
		const footer = shell.getByRole('contentinfo');
		const main = shell.getByRole('main');
		const band = () =>
			aside.evaluate((element) => {
				const style = getComputedStyle(element, '::after');
				return {
					background: style.backgroundColor,
					row: style.gridRowStart,
					content: style.content,
				};
			});

		const defaultSidebar = await resolveTokenColor(page, '--ads-color-surface-raised');
		const footerColor = await footer.evaluate(
			(element) => getComputedStyle(element).backgroundColor,
		);
		await expect(nav).toHaveCSS('background-color', defaultSidebar);
		await expect.poll(async () => (await band()).background).toBe(defaultSidebar);
		await expect.poll(async () => (await band()).row).toBe('3');

		await shell.evaluate((element) => {
			element.style.setProperty('--ads-sidebar-background', 'initial');
			element.style.setProperty('--ads-color-surface-raised', '#abcdef');
		});
		const raisedOverride = await resolveTokenColor(
			page,
			'--ads-color-surface-raised',
			'.ads-admin-shell',
		);
		await expect(nav).toHaveCSS('background-color', raisedOverride);
		await expect.poll(async () => (await band()).background).toBe(raisedOverride);
		await shell.evaluate((element) => {
			element.style.removeProperty('--ads-color-surface-raised');
		});

		await page.locator('html').evaluate(
			(element, { token, theme: currentTheme }) => {
				element.style.setProperty(token, currentTheme === 'light' ? '#eaf2ff' : '#223344');
			},
			{ token: customSidebarToken, theme },
		);
		const customSidebar = await resolveTokenColor(page, customSidebarToken);
		await shell.evaluate((element, token) => {
			element.style.setProperty('--ads-sidebar-background', `var(${token})`);
		}, customSidebarToken);
		await expect(nav).toHaveCSS('background-color', customSidebar);
		await expect.poll(async () => (await band()).background).toBe(customSidebar);
		await expect(footer).toHaveCSS('background-color', footerColor);

		const checkGeometry = async () => {
			const navBox = (await nav.boundingBox())!;
			const asideBox = (await aside.boundingBox())!;
			const footerBox = (await footer.boundingBox())!;
			expect(Math.abs(navBox.y + navBox.height - footerBox.y)).toBeLessThanOrEqual(1);
			expect(
				Math.abs(asideBox.y + asideBox.height - footerBox.y - footerBox.height),
			).toBeLessThanOrEqual(1);
		};
		await checkGeometry();

		const toggle = page.getByRole('button', { name: 'Recolher barra lateral' });
		await waitForHydration(toggle);
		await toggle.click();
		await expect(aside).toHaveAttribute('data-collapsed', 'true');
		await expect.poll(async () => (await band()).background).toBe(customSidebar);
		await checkGeometry();

		await page.getByRole('button', { name: 'Conteúdo longo' }).click();
		await expect
			.poll(() => main.evaluate((element) => element.scrollHeight > element.clientHeight))
			.toBe(true);
		await main.evaluate((element) => element.scrollTo(0, element.scrollHeight));
		await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
		await checkGeometry();

		await page.getByRole('button', { name: 'Remover footer' }).click();
		await expect(footer).toHaveCount(0);
		await expect.poll(async () => (await band()).content).toBe('none');
		await page.getByRole('button', { name: 'Mostrar footer' }).click();
		await expect(footer).toBeVisible();
		await expect.poll(async () => (await band()).background).toBe(customSidebar);

		await page.setViewportSize({ width: 390, height: 844 });
		await expect(aside).toHaveCount(0);
		const trigger = page.getByRole('button', { name: 'Abrir navegação' });
		await trigger.click();
		await expect(page.getByRole('dialog')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(trigger).toBeFocused();
	});
}

test('layout standard não recebe faixa adicional', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/catalogo-shell?breadcrumb=standard');
	const shell = page.locator('.ads-admin-shell').filter({
		has: page.getByRole('heading', { name: 'Clientes', exact: true }),
	});
	const aside = shell.locator('.ads-admin-shell-sidebar-desktop');
	await expect(shell.getByRole('navigation', { name: 'Trilha de navegação' })).toBeVisible();
	await expect(shell.getByRole('contentinfo')).toBeVisible();
	await expect(aside).toHaveCount(1);
	await expect
		.poll(() => aside.evaluate((element) => getComputedStyle(element, '::after').content))
		.toBe('none');
});
