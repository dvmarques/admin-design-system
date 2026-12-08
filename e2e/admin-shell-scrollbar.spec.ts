import { expect, test, type Locator } from '@playwright/test';
import { waitForHydration } from './hydration';

async function contrast(button: Locator) {
	return button.evaluate((el) => {
		const icon = el.querySelector('.ads-admin-shell-sidebar-toggle-icon')!;
		const luminance = (color: string) => {
			const channels = color
				.match(/\d+(?:\.\d+)?/g)!
				.slice(0, 3)
				.map(Number);
			const linear = channels.map((value) => {
				const s = value / 255;
				return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
			});
			return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
		};
		const a = luminance(getComputedStyle(icon).borderBottomColor);
		const b = luminance(getComputedStyle(el).backgroundColor);
		return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
	});
}

for (const theme of ['light', 'dark'] as const) {
	test(`contraste e rolagem nativa do shell (${theme})`, async ({ page, browserName }) => {
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
		await page.setViewportSize({ width: 1280, height: 420 });
		await page.goto('/componentes');
		await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

		const toggle = page.getByRole('button', { name: 'Recolher barra lateral' });
		const nav = page.locator('.ads-admin-shell-sidebar-desktop > .ads-admin-shell-sidebar');
		const main = page.getByRole('main');
		await waitForHydration(toggle);
		await expect.poll(() => contrast(toggle)).toBeGreaterThanOrEqual(3);
		await toggle.hover();
		await expect.poll(() => contrast(toggle)).toBeGreaterThanOrEqual(3);
		await page.mouse.move(500, 200);

		const background = theme === 'light' ? '#223344' : '#eaf2ff';
		await page.addStyleTag({
			content: `.ads-admin-shell { --ads-sidebar-background: ${background}; }`,
		});
		await expect.poll(() => contrast(toggle)).toBeGreaterThanOrEqual(3);
		await toggle.focus();
		await page.keyboard.press('Enter');
		const expand = page.getByRole('button', { name: 'Expandir barra lateral' });
		await expect(expand).toBeFocused();
		await expect(expand).toHaveAttribute('aria-expanded', 'false');
		await expect.poll(() => contrast(expand)).toBeGreaterThanOrEqual(3);
		await expand.hover();
		await expect.poll(() => contrast(expand)).toBeGreaterThanOrEqual(3);
		await page.mouse.move(500, 200);
		await page.keyboard.press('Space');
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');

		await page.addStyleTag({
			content: `.ads-admin-shell {
				--ads-sidebar-toggle-background: #223344;
				--ads-sidebar-toggle-text: #f8fafc;
				--ads-sidebar-toggle-hover-background: #354b65;
				--ads-sidebar-scrollbar-color: #a0aec0 #223344;
				--ads-admin-shell-main-scrollbar-color: #64748b #f8fafc;
				--ads-sidebar-scrollbar-width: thin;
			}`,
		});
		await expect(toggle).toHaveCSS('color', 'rgb(248, 250, 252)');
		await expect(toggle).toHaveCSS('background-color', 'rgb(34, 51, 68)');
		await toggle.hover();
		await expect(toggle).toHaveCSS('background-color', 'rgb(53, 75, 101)');
		await expect.poll(() => contrast(toggle)).toBeGreaterThanOrEqual(3);

		const support = await page.evaluate(() => {
			const probe = document.createElement('div');
			probe.style.cssText = 'position: absolute; height: 20px; overflow: scroll;';
			document.body.append(probe);
			probe.style.setProperty('scrollbar-width', 'thin');
			const thin = getComputedStyle(probe).getPropertyValue('scrollbar-width');
			probe.style.setProperty('scrollbar-width', 'auto');
			const auto = getComputedStyle(probe).getPropertyValue('scrollbar-width');
			probe.remove();
			return {
				color: CSS.supports('scrollbar-color', 'red blue'),
				width: CSS.supports('scrollbar-width', 'thin'),
				thin,
				auto,
			};
		});
		if (support.color) {
			await expect(nav).toHaveCSS('scrollbar-color', 'rgb(160, 174, 192) rgb(34, 51, 68)');
			await expect(main).toHaveCSS('scrollbar-color', 'rgb(100, 116, 139) rgb(248, 250, 252)');
		}
		if (support.width) {
			// Firefox headless can suppress native scrollbars even on an independent element.
			if (browserName !== 'firefox' || support.thin !== 'none' || support.auto !== 'none') {
				expect(support.thin).toBe('thin');
				expect(support.auto).toBe('auto');
			}
			await expect(nav).toHaveCSS('scrollbar-width', support.thin);
			await expect(main).toHaveCSS('scrollbar-width', support.auto);
		}

		await nav.evaluate((el) => {
			const overflow = document.createElement('div');
			overflow.style.height = '2000px';
			el.append(overflow);
		});
		await main.evaluate((el) => el.scrollTo(0, 200));
		const mainTop = await main.evaluate((el) => el.scrollTop);
		expect(mainTop).toBeGreaterThan(0);
		await nav.evaluate((el) => el.scrollTo(0, el.scrollHeight));
		expect(await nav.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
		expect(await main.evaluate((el) => el.scrollTop)).toBe(mainTop);
	});
}

test('alto contraste restaura barras nativas', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'Emulação de forced-colors na matriz Chromium');
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/');
	await page.addStyleTag({
		content: `.ads-admin-shell {
			--ads-sidebar-toggle-background: #223344;
			--ads-sidebar-toggle-text: #f8fafc;
			--ads-sidebar-scrollbar-color: #a0aec0 #223344;
			--ads-admin-shell-main-scrollbar-color: #64748b #f8fafc;
			--ads-sidebar-scrollbar-width: thin;
		}`,
	});
	const toggle = page.getByRole('button', { name: 'Recolher barra lateral' });
	const nav = page.locator('.ads-admin-shell-sidebar-desktop > .ads-admin-shell-sidebar');
	const main = page.getByRole('main');
	await waitForHydration(toggle);
	await expect(nav).toHaveCSS('scrollbar-width', 'thin');

	for (const media of [{ contrast: 'more' }, { forcedColors: 'active' }] as const) {
		await page.emulateMedia(media);
		await expect(nav).toHaveCSS('scrollbar-width', 'auto');
		await expect(nav).toHaveCSS('scrollbar-color', 'auto');
		await expect(main).toHaveCSS('scrollbar-color', 'auto');
		await expect.poll(() => contrast(toggle)).toBeGreaterThanOrEqual(3);
	}
	await toggle.focus();
	await page.keyboard.press('Enter');
	const expand = page.getByRole('button', { name: 'Expandir barra lateral' });
	await expect(expand).toBeFocused();
	await expect(expand).toHaveAttribute('aria-expanded', 'false');
});
