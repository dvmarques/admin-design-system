import { expect, test, type Locator } from '@playwright/test';
import { expectNoAxeViolations } from './axe';
import { waitForHydration } from './hydration';

const form = (section: Locator) => section.locator('form');
const data = (section: Locator) =>
	form(section).evaluate((node: HTMLFormElement) => [...new FormData(node).entries()]);
const reset = (section: Locator) => form(section).evaluate((node: HTMLFormElement) => node.reset());
const field = (section: Locator, name: string) => section.getByLabel(name, { exact: true });

const defaults = [
	['text', 'a'],
	['area', 'a'],
	['check', 'on'],
	['switch', 'on'],
	['radio', 'a'],
	['select', 'a'],
	['multiple', 'a'],
	['date', '2026-03-10'],
	['start', '2026-03-10'],
	['end', '2026-03-12'],
	['time', '09:30'],
	['partial', ''],
	['otp', '0012'],
	['password', 'abc'],
	['mask', '123-456'],
	['placeholder', 'a'],
	['combo', 'a'],
	['popover', 'a'],
	['auto', 'a'],
	['multi', 'a'],
];

const changed = [
	['text', 'b'],
	['area', 'b'],
	['radio', 'b'],
	['select', 'b'],
	['multiple', 'b'],
	['date', '2026-03-15'],
	['start', '2026-03-15'],
	['end', '2026-03-18'],
	['time', '15:45'],
	['partial', ''],
	['otp', '9876'],
	['password', 'abcdef'],
	['mask', '987-654'],
	['placeholder', 'b'],
	['combo', 'b'],
	['popover', 'b'],
	['auto', 'b'],
	['multi', 'b'],
];

test.beforeEach(async ({ page }) => {
	await page.goto('/reset-form');
	await waitForHydration(
		page.getByTestId('uncontrolled').getByRole('button', { name: 'Restaurar' }),
	);
});

test('reset de defaults, FormData, validade, foco e callbacks em controles reais', async ({
	page,
}) => {
	const section = page.getByTestId('uncontrolled');
	const other = page.getByTestId('controlled');
	await expect.poll(() => data(section)).toEqual(defaults);
	await field(section, 'Texto').fill('editado');
	await field(section, 'Descrição').fill('editado');
	const checkbox = section.getByRole('checkbox', { name: 'Checkbox', exact: true });
	await checkbox.press('Space');
	await expect(checkbox).not.toBeChecked();
	const toggle = section.getByRole('checkbox', { name: 'Switch', exact: true });
	await toggle.press('Space');
	await expect(toggle).not.toBeChecked();
	const radio = section.getByRole('radio', { name: 'Rádio B' });
	await radio.press('Space');
	await expect(radio).toBeChecked();
	await field(section, 'Select').selectOption('b');
	await field(section, 'Select múltiplo').selectOption(['b']);
	await field(section, 'Data').fill('15/03/2026');
	await field(section, 'Data').press('Tab');
	await field(section, 'Início').fill('11/03/2026');
	await field(section, 'Início').press('Tab');
	await field(section, 'Horas').selectOption('15');
	await field(section, 'Horas parciais').selectOption('15');
	await section.locator('input[type="file"]').setInputFiles({
		name: 'edited.txt',
		mimeType: 'text/plain',
		buffer: Buffer.from('edit'),
	});
	await expect(section.getByText('edited.txt', { exact: true })).toBeVisible();
	await section.locator('input[type="file"]').setInputFiles({
		name: 'rejected.csv',
		mimeType: 'text/csv',
		buffer: Buffer.from('invalid'),
	});
	await expect(section.getByText(/tipo de arquivo não permitido/)).toBeVisible();
	await field(section, 'OTP').fill('9876');
	await field(section, 'Senha').fill('abcdef');
	await expect(section.locator('.ads-password-input__rule')).toHaveAttribute('data-met', 'true');
	await field(section, 'Máscara').fill('');
	await field(section, 'Máscara').pressSequentially('987654');
	await expect(field(section, 'Máscara')).toHaveValue('987-654');
	await field(section, 'Select placeholder').selectOption('b');
	await field(section, 'Combobox').fill('Beta');
	await page
		.getByRole('listbox', { name: 'Sugestões' })
		.getByRole('option', { name: 'Beta' })
		.click();
	const popover = section.getByTestId('popover').getByRole('button');
	await popover.click();
	await page
		.getByRole('dialog', { name: 'uncontrolled opções' })
		.getByRole('option', { name: 'Beta' })
		.click();
	await field(section, 'Autocomplete').fill('Beta');
	await page
		.getByRole('listbox', { name: 'Sugestões' })
		.getByRole('option', { name: 'Beta' })
		.click();
	await section.getByRole('button', { name: 'Remover Alfa' }).click();
	await field(section, 'MultiSelect').fill('Beta');
	await expect(field(section, 'MultiSelect')).toBeFocused();
	expect(
		await field(section, 'MultiSelect').evaluate((node: HTMLInputElement) => node.validity.valid),
	).toBe(false);

	const edits = await section.getByTestId('edits').textContent();
	const maskBefore = Number(
		(await section.getByTestId('masked-changes').textContent())!.split(': ')[1],
	);
	const before = await data(section);
	await reset(other);
	expect(await data(section)).toEqual(before);

	await form(section).evaluate((node) => {
		node.addEventListener('reset', (event) => event.preventDefault(), { once: true });
	});
	await reset(section);
	await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
	expect(await data(section)).toEqual(before);
	await expect(field(section, 'MultiSelect')).toHaveValue('Beta');
	await expect(section.getByText('edited.txt', { exact: true })).toBeVisible();

	await reset(section);
	await expect.poll(() => data(section)).toEqual(defaults);
	await expect(field(section, 'MultiSelect')).toHaveValue('');
	await expect(field(section, 'MultiSelect')).toHaveAttribute('aria-expanded', 'false');
	await expect(field(section, 'MultiSelect')).toBeFocused();
	await expect(field(section, 'OTP')).toHaveValue('0012');
	await expect(section.locator('.ads-otp-input__slot')).toHaveText(['0', '0', '1', '2']);
	await expect(section.locator('.ads-password-input__rule')).toHaveAttribute('data-met', 'false');
	await expect(field(section, 'Combobox')).toHaveValue('Alfa');
	await expect(field(section, 'Autocomplete')).toHaveValue('Alfa');
	await expect(popover).toHaveAccessibleName('Alfa');
	await expect(field(section, 'Data')).toHaveValue('10/03/2026');
	await expect(field(section, 'Horas parciais')).toHaveValue('');
	await expect(section.getByText('initial.txt', { exact: true })).toBeVisible();
	await expect(section.getByText(/tipo de arquivo não permitido/)).toHaveCount(0);
	await expect(section.getByTestId('edits')).toHaveText(edits!);
	await expect(section.getByTestId('masked-changes')).toHaveText('Máscara: ' + (maskBefore + 1));
	expect(
		await field(section, 'MultiSelect').evaluate((node: HTMLInputElement) => node.validity.valid),
	).toBe(true);
});

test('reset cancelado preserva mudanças; botão reset restaura os defaults', async ({ page }) => {
	const section = page.getByTestId('uncontrolled');
	await field(section, 'OTP').fill('9876');
	await field(section, 'Texto').fill('editado');
	await field(section, 'Data').fill('inválido');
	await field(section, 'Data').press('Tab');
	await field(section, 'Horas parciais').selectOption('15');
	await field(section, 'Combobox').fill('Beta');
	await page
		.getByRole('listbox', { name: 'Sugestões' })
		.getByRole('option', { name: 'Beta' })
		.click();
	await field(section, 'Máscara').fill('');
	await field(section, 'Máscara').pressSequentially('987654');
	const cancel = section.getByRole('checkbox', { name: 'Cancelar reset' });
	await cancel.press('Space');
	await expect(cancel).toBeChecked();
	const before = await data(section);
	await section.getByRole('button', { name: 'Restaurar' }).click();
	// Let any incorrectly scheduled reconciliation run before checking the unchanged state.
	await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
	expect(await data(section)).toEqual(before);
	await expect(field(section, 'Data')).toHaveValue('inválido');
	await expect(field(section, 'Horas parciais')).toHaveValue('15');
	await cancel.press('Space');
	await expect(cancel).not.toBeChecked();
	await section.getByRole('button', { name: 'Restaurar' }).click();
	await expect.poll(() => data(section)).toEqual(defaults);
	await expect(field(section, 'Data')).toHaveValue('10/03/2026');
	await expect(field(section, 'Horas parciais')).toHaveValue('');
});

test('props controladas atualizadas prevalecem sobre os defaults nativos', async ({ page }) => {
	const section = page.getByTestId('controlled');
	await section.getByRole('button', { name: 'Alterar props' }).click();
	await expect.poll(() => data(section)).toEqual(changed);
	await field(section, 'Combobox').fill('Alfa');
	await field(section, 'Autocomplete').fill('Alfa');
	await field(section, 'MultiSelect').fill('Alfa');
	await field(section, 'Data').fill('inválido');
	const edits = await section.getByTestId('edits').textContent();
	const mask = await section.getByTestId('masked-changes').textContent();
	await form(section).evaluate((node) => {
		node.addEventListener('reset', (event) => event.preventDefault(), { once: true });
	});
	await reset(section);
	await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
	await expect(field(section, 'Data')).toHaveValue('inválido');
	await expect(field(section, 'MultiSelect')).toHaveValue('Alfa');
	await reset(section);
	await expect.poll(() => data(section)).toEqual(changed);
	await expect(field(section, 'Combobox')).toHaveValue('Beta');
	await expect(field(section, 'Autocomplete')).toHaveValue('Beta');
	await expect(field(section, 'Data')).toHaveValue('15/03/2026');
	await expect(field(section, 'MultiSelect')).toHaveValue('');
	await expect(section.getByText('other.txt', { exact: true })).toBeVisible();
	await expect(section.getByTestId('edits')).toHaveText(edits!);
	await expect(section.getByTestId('masked-changes')).toHaveText(mask!);
});

for (const theme of ['light', 'dark'] as const) {
	test('reset permanece acessível em 320px no tema ' + theme, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 720 });
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
		await page.reload();
		const section = page.getByTestId('uncontrolled');
		await waitForHydration(section.getByRole('button', { name: 'Restaurar' }));
		await field(section, 'OTP').fill('9876');
		await reset(section);
		await expect(field(section, 'OTP')).toHaveValue('0012');
		await expect.poll(() => data(section)).toEqual(defaults);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
			320,
		);
		await expectNoAxeViolations(page);
	});
}
