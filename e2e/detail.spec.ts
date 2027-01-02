import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './axe';
import { waitForHydration } from './hydration';

test('Página de detalhe: description list e timeline no catálogo, sem violações axe', async ({
	page,
}) => {
	await page.goto('/catalogo/description-list');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	await waitForHydration(preview.getByRole('button', { name: 'Editar' }));

	await expect(preview.locator('dl.ads-description-list')).toBeVisible();
	await expect(preview.locator('dt', { hasText: 'Nome' })).toBeVisible();
	await expect(preview.getByText('Cliente Exemplo')).toBeVisible();
	await expect(preview.getByText('—')).toBeVisible();

	const timeline = preview.getByRole('list', { name: 'Histórico do registro' });
	await expect(timeline).toBeVisible();
	await expect(timeline.getByRole('listitem')).toHaveCount(3);
	await expect(timeline.locator('time[datetime="2027-01-02T09:41:00-03:00"]')).toBeVisible();

	await preview.getByRole('button', { name: 'Editar' }).click();
	await expect(preview.getByRole('status')).toHaveText('Editar e-mail');
	await expectNoAxeViolations(page);
});
