import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './axe';

test('AdsAlert: feedback persistente, ações e fechamento controlado', async ({ page }) => {
	await page.goto('/catalogo/alert');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	await expect(
		preview.getByRole('status').filter({ hasText: 'Resultado da operação' }),
	).toBeVisible();
	await preview.getByLabel('Variante').selectOption('error');
	await expect(preview.getByRole('alert').first()).toContainText('Não foi possível salvar');
	await preview.getByRole('button', { name: 'Fechar mensagem' }).click();
	await expect(
		preview.getByRole('alert').filter({ hasText: 'Não foi possível salvar' }),
	).toHaveCount(0);
	await preview.getByRole('button', { name: 'Mostrar mensagem' }).click();
	await preview.getByLabel('Apresentação').selectOption('callout');
	await expect(preview.getByRole('alert').first()).toHaveAttribute('data-appearance', 'callout');
	await expectNoAxeViolations(page);
});

test('AdsAlert: botão de fechar operável por teclado', async ({ page }) => {
	await page.goto('/catalogo/alert');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	const close = preview.getByRole('button', { name: 'Fechar mensagem' });
	await close.focus();
	await expect(close).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(
		preview.getByRole('status').filter({ hasText: 'Resultado da operação' }),
	).toHaveCount(0);
	await expect(page.locator('body')).not.toBeFocused();
});

test('AdsAlert: cores forçadas distinguem a severidade sem depender de cor', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
	await page.goto('/catalogo/alert');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	await preview.getByLabel('Variante').selectOption('error');
	const style = await preview
		.getByRole('alert')
		.first()
		.evaluate((element) => getComputedStyle(element).borderTopStyle);
	expect(style).toBe('double');
});

test('AdsAlert: o foco ao fechar ignora vizinhos ocultos e vai para o próximo visível', async ({
	page,
}) => {
	await page.goto('/catalogo/alert');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	const alert = preview.getByRole('status').filter({ hasText: 'Resultado da operação' });
	await alert.evaluate((element) => {
		const make = (label: string, style: string) => {
			const button = document.createElement('button');
			button.type = 'button';
			button.textContent = label;
			button.setAttribute('style', style);
			return button;
		};
		element.after(
			make('Oculto display', 'display:none'),
			make('Oculto visibility', 'visibility:hidden'),
			make('Próximo visível', ''),
		);
	});
	await preview.getByRole('button', { name: 'Fechar mensagem' }).focus();
	await page.keyboard.press('Enter');
	await expect(alert).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Próximo visível' })).toBeFocused();
});

for (const theme of ['light', 'dark'] as const) {
	test(`AdsAlert: alinhamento dismissível no tema ${theme}`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: theme });
		await page.setViewportSize({ width: 1280, height: 900 });
		await page.goto('/catalogo/alert');
		const preview = page.getByRole('region', { name: 'Demonstração interativa' });
		const short = preview.locator('.ads-alert').filter({
			has: page.getByRole('button', { name: 'Dispensar mensagem curta' }),
		});
		const linked = preview.locator('.ads-alert').filter({
			has: page.getByRole('button', { name: 'Dispensar mensagem com link' }),
		});
		const long = preview.locator('.ads-alert').filter({
			has: page.getByRole('button', { name: 'Dispensar mensagem longa' }),
		});

		for (const appearance of ['compact', 'callout'] as const) {
			await preview.getByLabel('Apresentação').selectOption(appearance);
			for (const alert of [short, linked]) {
				await expect(alert).toHaveAttribute('data-appearance', appearance);
				const centers = await alert.evaluate((element) => {
					const selectors = ['.ads-alert-icon', '.ads-alert-description', '.ads-alert-close'];
					return selectors.map((selector) => {
						const rect = element.querySelector(selector)!.getBoundingClientRect();
						return rect.top + rect.height / 2;
					});
				});
				expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
			}
			await expect(long).toHaveCSS('align-items', /^(?:flex-|flow-)?start$/);
			await expect(long.locator('.ads-alert-icon')).toHaveCSS('margin-top', '2px');
			await expect(long.locator('.ads-alert-close')).toHaveCSS('margin-top', '-4px');
		}
		await expect(linked.getByRole('link', { name: 'Ver detalhes' })).toBeVisible();
		await page.setViewportSize({ width: 320, height: 900 });
		const fits = await linked.evaluate((element) => element.scrollWidth <= element.clientWidth);
		expect(fits).toBe(true);
		await expectNoAxeViolations(page);
		const close = linked.getByRole('button', { name: 'Dispensar mensagem com link' });
		await close.focus();
		await page.keyboard.press('Enter');
		await expect(linked).toHaveCount(0);
	});
}
