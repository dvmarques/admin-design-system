import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './axe';
import { waitForHydration } from './hydration';

test('AdsCommandPalette: Ctrl+K no shell busca, navega com setas e Enter', async ({ page }) => {
	await page.goto('/');
	await waitForHydration(page.getByRole('heading').first());

	await page.keyboard.press('Control+k');
	const search = page.getByRole('combobox', { name: 'Buscar comandos' });
	await expect(search).toBeFocused();
	await expect(page.getByRole('listbox', { name: 'Buscar comandos' })).toBeVisible();

	await search.fill('numberinput');
	const option = page.getByRole('option', { name: /NumberInput/ });
	await expect(option).toHaveAttribute('aria-selected', 'true');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/catalogo\/number-input$/);
	await expect(search).toBeHidden();
});

test('AdsCommandPalette: Escape fecha, recentes aparecem e axe não acusa', async ({ page }) => {
	await page.goto('/catalogo/command-palette');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	await waitForHydration(preview.getByRole('button', { name: 'Abrir paleta' }));

	await preview.getByRole('button', { name: 'Abrir paleta' }).click();
	const search = page.getByRole('combobox', { name: 'Buscar comandos' });
	await expect(search).toBeFocused();
	await search.fill('configuracoes');
	await expect(page.getByRole('option', { name: /Configurações/ })).toBeVisible();
	await page.keyboard.press('Enter');
	await expect(preview.getByRole('status')).toHaveText('Selecionado: Configurações');
	await expect(search).toBeHidden();

	await preview.getByRole('button', { name: 'Abrir paleta' }).click();
	await expect(search).toBeFocused();
	await expect(page.getByRole('group', { name: 'Recentes' })).toContainText('Configurações');
	await expectNoAxeViolations(page);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Escape');
	await expect(search).toBeHidden();
});
