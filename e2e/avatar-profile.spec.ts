import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
	test(`avatar de perfil e bordas em tema ${theme}`, async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 900 });
		await page.goto('/catalogo/avatar');
		const preview = page.getByRole('region', { name: 'Demonstração interativa' });
		await page.getByLabel('Tema da demonstração').selectOption(theme);
		await expect(preview).toHaveAttribute('data-theme', theme);
		const bordered = preview.getByRole('img', { name: 'Foto com borda' }).locator('..');
		const borderless = preview.getByRole('img', { name: 'Foto sem borda' }).locator('..');
		const profile = preview.getByRole('img', { name: 'Foto de perfil' }).locator('..');
		const fallback = preview.locator('.ads-avatar-profile').filter({ hasNot: page.locator('img') });
		await expect(bordered).toHaveCSS('border-top-width', '1px');
		await expect(borderless).toHaveCSS('border-top-width', '0px');
		const expectedColor = await bordered.evaluate((element) => {
			const probe = document.createElement('span');
			probe.style.color = 'var(--ads-color-border-control)';
			element.append(probe);
			const color = getComputedStyle(probe).color;
			probe.remove();
			return color;
		});
		await expect(bordered).toHaveCSS('border-top-color', expectedColor);
		for (const avatar of [profile, fallback]) {
			await expect(avatar).toHaveCSS('width', '192px');
			await expect(avatar).toHaveCSS('height', '192px');
		}
		await profile.evaluate((element) => {
			const parent = element.parentElement!;
			parent.style.width = '120px';
		});
		await expect(profile).toHaveCSS('width', '120px');
		await expect(profile).toHaveCSS('height', '120px');
	});
}
