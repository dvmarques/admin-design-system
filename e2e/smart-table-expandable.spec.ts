import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './axe';
import { waitForHydration } from './hydration';

test('SmartTable: linhas expansíveis por teclado e rodapé de totais no catálogo', async ({
	page,
}) => {
	await page.goto('/catalogo/smart-table');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	const table = preview.getByRole('table', { name: 'Vendas de demonstração' });
	await waitForHydration(table.getByRole('button', { name: 'Recolher Ana' }));

	// Ana já vem expandida; o rodapé mostra o total alinhado à coluna de valor.
	await expect(table.getByText('Observação: Entregar pela manhã')).toBeVisible();
	const foot = table.locator('tfoot');
	await expect(foot.getByRole('cell', { name: 'Total', exact: true })).toBeVisible();
	await expect(foot.getByRole('cell', { name: '400', exact: true })).toBeVisible();

	// Teclado: expandir Bruno com Enter, foco permanece no botão.
	const expandBruno = table.getByRole('button', { name: 'Expandir Bruno' });
	await expandBruno.focus();
	await page.keyboard.press('Enter');
	const collapseBruno = table.getByRole('button', { name: 'Recolher Bruno' });
	await expect(collapseBruno).toHaveAttribute('aria-expanded', 'true');
	await expect(collapseBruno).toBeFocused();
	await expect(table.getByText('Observação: Cliente retira')).toBeVisible();

	// Recolher com Space remove o detalhe do DOM.
	await page.keyboard.press('Space');
	await expect(table.getByRole('button', { name: 'Expandir Bruno' })).toBeFocused();
	await expect(table.getByText('Observação: Cliente retira')).toHaveCount(0);

	await expectNoAxeViolations(page);
});
