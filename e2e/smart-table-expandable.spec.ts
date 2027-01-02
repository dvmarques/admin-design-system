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

test('SmartTable virtualizada: foco por Tab não fica sob o rodapé de totais fixo', async ({
	page,
}) => {
	await page.goto('/catalogo/smart-table');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	const table = preview.getByRole('table', { name: 'Vendas virtualizadas com totais' });
	await waitForHydration(table.getByRole('button', { name: 'Cliente 1', exact: true }));

	// Cabeçalho + 100 linhas + rodapé; janela parcial com overscan zero.
	await expect(table).toHaveAttribute('aria-rowcount', '102');
	await expect(table.locator('tfoot tr')).toHaveAttribute('aria-rowindex', '102');
	expect(await table.locator('tbody tr[aria-rowindex]').count()).toBeLessThan(20);

	const region = preview.getByRole('region', { name: 'Vendas virtualizadas com totais' });
	const foot = table.locator('tfoot');
	await expect(foot.getByRole('cell', { name: '1000', exact: true })).toBeVisible();

	// Tabula pelos controles das linhas: ao chegar à borda inferior, o navegador
	// rola a região respeitando o espaço reservado ao rodapé fixo.
	await table.getByRole('button', { name: 'Cliente 1', exact: true }).focus();
	for (let i = 0; i < 8; i++) {
		await page.keyboard.press('Tab');
	}
	const focused = table.getByRole('button', { name: 'Cliente 9', exact: true });
	await expect(focused).toBeFocused();

	const geometry = await focused.evaluate((node) => {
		const foot = node.closest('table')!.querySelector('tfoot td')!;
		const region = node.closest('.ads-smart-table-scroll')!;
		const focusedRect = node.getBoundingClientRect();
		const footRect = foot.getBoundingClientRect();
		const regionRect = region.getBoundingClientRect();
		return {
			focusedTop: focusedRect.top,
			focusedBottom: focusedRect.bottom,
			footTop: footRect.top,
			footBottom: footRect.bottom,
			regionTop: regionRect.top,
			regionBottom: regionRect.bottom,
		};
	});
	// Controle focado inteiro acima do rodapé e dentro da região visível.
	expect(geometry.focusedBottom).toBeLessThanOrEqual(geometry.footTop + 1);
	expect(geometry.focusedTop).toBeGreaterThanOrEqual(geometry.regionTop);
	// Totais continuam fixos na base da região.
	expect(Math.abs(geometry.footBottom - geometry.regionBottom)).toBeLessThan(2);

	// Rodapé mais alto que a estimativa (conteúdo com quebra/várias linhas): a reserva
	// inferior acompanha a altura real medida e o foco continua acima do rodapé.
	const setFooterHeight = async (height: number) => {
		await foot.evaluate((node, value) => {
			node.querySelectorAll('td').forEach((cell) => {
				(cell as HTMLElement).style.height = `${value}px`;
			});
		}, height);
		await expect
			.poll(async () =>
				region.evaluate((node) => Number.parseFloat(getComputedStyle(node).scrollPaddingBottom)),
			)
			.toBeGreaterThanOrEqual(height - 1);
	};
	const expectFocusedAboveFooter = async (name: string) => {
		const focusedButton = table.getByRole('button', { name, exact: true });
		await expect(focusedButton).toBeFocused();
		const boxes = await focusedButton.evaluate((node) => {
			const footCell = node.closest('table')!.querySelector('tfoot td')!;
			return {
				focusedBottom: node.getBoundingClientRect().bottom,
				footTop: footCell.getBoundingClientRect().top,
			};
		});
		expect(boxes.focusedBottom).toBeLessThanOrEqual(boxes.footTop + 1);
	};

	await setFooterHeight(96);
	await region.evaluate((node) => {
		node.scrollTop = 0;
	});
	await table.getByRole('button', { name: 'Cliente 1', exact: true }).focus();
	for (let i = 0; i < 8; i++) {
		await page.keyboard.press('Tab');
	}
	await expectFocusedAboveFooter('Cliente 9');

	// Reflow: rodapé encolhe e a reserva acompanha, sem prender o foco.
	await setFooterHeight(64);
	for (let i = 0; i < 4; i++) {
		await page.keyboard.press('Tab');
	}
	await expectFocusedAboveFooter('Cliente 13');

	// Último registro alcançável rolando até o fim, com o rodapé ainda visível.
	await region.evaluate((node) => {
		node.scrollTop = node.scrollHeight;
	});
	await expect(table.getByRole('cell', { name: 'Cliente 100', exact: true })).toBeVisible();
	await expect(foot.getByRole('cell', { name: '1000', exact: true })).toBeVisible();
	const lastBox = (await table
		.getByRole('cell', { name: 'Cliente 100', exact: true })
		.boundingBox())!;
	const footBoxEnd = (await foot.boundingBox())!;
	expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(footBoxEnd.y + 1);
});
