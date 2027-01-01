import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './axe';
import { waitForHydration } from './hydration';

async function openDemo(page: Page, theme?: 'light' | 'dark') {
	if (theme) {
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
	}
	await page.goto('/catalogo/number-input');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	await waitForHydration(preview.getByRole('spinbutton', { name: 'Preço unitário' }));
	return preview;
}

test('AdsNumberInput: exemplo financeiro formata moeda, percentual e total', async ({ page }) => {
	const preview = await openDemo(page);
	const price = preview.getByRole('spinbutton', { name: 'Preço unitário' });
	const discount = preview.getByRole('spinbutton', { name: 'Desconto' });
	const quantity = preview.getByRole('spinbutton', { name: 'Quantidade' });

	await expect(price).toHaveValue(/R\$\s1\.234,50/);
	await expect(discount).toHaveValue('15%');
	await expect(quantity).toHaveValue('3');
	await expect(preview.getByRole('status')).toHaveText(/Total com desconto: R\$\s3\.147,98/);

	await price.click();
	await expect(price).toHaveValue('1234,50');
	await price.fill('2000');
	await price.blur();
	await expect(price).toHaveValue(/R\$\s2\.000,00/);
	await expect(preview.getByRole('status')).toHaveText(/Total com desconto: R\$\s5\.100,00/);

	await discount.click();
	await discount.fill('10');
	await discount.blur();
	await expect(discount).toHaveValue('10%');
	await expect(preview.getByRole('status')).toHaveText(/Total com desconto: R\$\s5\.400,00/);

	await quantity.focus();
	await page.keyboard.press('ArrowUp');
	await expect(quantity).toHaveValue('4');
	await quantity.blur();
	await expect(preview.getByRole('status')).toHaveText(/Total com desconto: R\$\s7\.200,00/);
});

test('AdsNumberInput: colagem monetária e vazio como null no exemplo', async ({ page }) => {
	const preview = await openDemo(page);
	const price = preview.getByRole('spinbutton', { name: 'Preço unitário' });
	await price.click();
	await price.fill('R$ 1.234.567,89');
	await price.blur();
	await expect(price).toHaveValue(/R\$\s1\.234\.567,89/);

	await price.click();
	await price.fill('');
	await price.blur();
	await expect(price).toHaveValue('');
	await expect(preview.getByRole('status')).toHaveText(/informe preço e quantidade/);
});

for (const theme of ['light', 'dark'] as const) {
	test(`AdsNumberInput: sem violações axe no tema ${theme}`, async ({ page }) => {
		await openDemo(page, theme);
		await expectNoAxeViolations(page);
	});
}
