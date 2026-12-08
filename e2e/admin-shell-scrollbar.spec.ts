import { expect, test, type Locator, type Page } from '@playwright/test';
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

/** Computed value this engine reports for a plain scrollable element with the same declaration. */
async function controlValue(
	page: Page,
	property: 'scrollbar-color' | 'scrollbar-width',
	value: string,
) {
	return page.evaluate(
		([name, declared]) => {
			const probe = document.createElement('div');
			probe.style.cssText = 'position: absolute; height: 20px; overflow: scroll;';
			document.body.append(probe);
			probe.style.setProperty(name, declared);
			const computed = getComputedStyle(probe).getPropertyValue(name);
			probe.remove();
			return computed;
		},
		[property, value] as const,
	);
}

const navSelector = '.ads-admin-shell-sidebar-desktop > .ads-admin-shell-sidebar';

for (const theme of ['light', 'dark'] as const) {
	test(`contraste e rolagem nativa do shell (${theme})`, async ({ page }) => {
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
		await page.setViewportSize({ width: 1280, height: 420 });
		await page.goto('/componentes');
		await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

		const toggle = page.getByRole('button', { name: 'Recolher barra lateral' });
		const nav = page.locator(navSelector);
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

		// Same engine, same declaration: the shell must report what a plain element reports.
		await expect(nav).toHaveCSS(
			'scrollbar-color',
			await controlValue(page, 'scrollbar-color', '#a0aec0 #223344'),
		);
		await expect(main).toHaveCSS(
			'scrollbar-color',
			await controlValue(page, 'scrollbar-color', '#64748b #f8fafc'),
		);
		await expect(nav).toHaveCSS(
			'scrollbar-width',
			await controlValue(page, 'scrollbar-width', 'thin'),
		);
		await expect(main).toHaveCSS(
			'scrollbar-width',
			await controlValue(page, 'scrollbar-width', 'auto'),
		);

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

test('alto contraste ignora os tokens e herda o ancestral', async ({ page, browserName }) => {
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
	const nav = page.locator(navSelector);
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

	// Without the shell tokens taking effect, the ancestor's own choice still reaches the regions
	// (forced-colors is the exception: the browser itself resets the color to the system's).
	await page.addStyleTag({ content: ':root { scrollbar-color: #112233 #445566; }' });
	await page.emulateMedia({ contrast: 'more', forcedColors: 'none' });
	await expect(nav).toHaveCSS('scrollbar-width', 'auto');
	await expect(nav).toHaveCSS('scrollbar-color', 'rgb(17, 34, 51) rgb(68, 85, 102)');
	await expect(main).toHaveCSS('scrollbar-color', 'rgb(17, 34, 51) rgb(68, 85, 102)');
	await page.emulateMedia({ forcedColors: 'active' });
	await expect(nav).toHaveCSS('scrollbar-color', 'auto');
	await expect(main).toHaveCSS('scrollbar-color', 'auto');
	await toggle.focus();
	await page.keyboard.press('Enter');
	const expand = page.getByRole('button', { name: 'Expandir barra lateral' });
	await expect(expand).toBeFocused();
	await expect(expand).toHaveAttribute('aria-expanded', 'false');
});

test('sem tokens as barras herdam o scrollbar-color do ancestral; com tokens, o token vale', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/');
	await page.addStyleTag({ content: ':root { scrollbar-color: #112233 #445566; }' });
	const nav = page.locator(navSelector);
	const main = page.getByRole('main');
	await waitForHydration(page.getByRole('button', { name: 'Recolher barra lateral' }));
	// Same engine, same declaration (WebKit may not support scrollbar-color and report an empty value).
	const ancestor = await controlValue(page, 'scrollbar-color', '#112233 #445566');
	const navToken = await controlValue(page, 'scrollbar-color', '#a0aec0 #223344');
	const mainToken = await controlValue(page, 'scrollbar-color', '#64748b #f8fafc');

	await expect(nav).toHaveCSS('scrollbar-color', ancestor);
	await expect(main).toHaveCSS('scrollbar-color', ancestor);

	await page.addStyleTag({
		content: '.ads-admin-shell { --ads-sidebar-scrollbar-color: #a0aec0 #223344; }',
	});
	await expect(nav).toHaveCSS('scrollbar-color', navToken);
	await expect(main).toHaveCSS('scrollbar-color', ancestor);

	await page.addStyleTag({
		content: '.ads-admin-shell { --ads-admin-shell-main-scrollbar-color: #64748b #f8fafc; }',
	});
	await expect(main).toHaveCSS('scrollbar-color', mainToken);
	await expect(nav).toHaveCSS('scrollbar-color', navToken);
});

test('tokens do botão recuperam o visual anterior baseado na sidebar', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/');
	const toggle = page.getByRole('button', { name: 'Recolher barra lateral' });
	await waitForHydration(toggle);
	await page.addStyleTag({
		content: `.ads-admin-shell {
			--ads-sidebar-background: #223344;
			--ads-sidebar-hover-background: #354b65;
			--ads-sidebar-toggle-background: var(
				--ads-sidebar-header-background,
				var(--ads-sidebar-background, var(--ads-color-surface-raised))
			);
			--ads-sidebar-toggle-hover-background: var(
				--ads-sidebar-hover-background,
				var(--ads-color-surface-hover)
			);
		}`,
	});
	await expect(toggle).toHaveCSS('background-color', 'rgb(34, 51, 68)');
	await toggle.hover();
	await expect(toggle).toHaveCSS('background-color', 'rgb(53, 75, 101)');
	await page.mouse.move(700, 400);

	await page.addStyleTag({
		content: '.ads-admin-shell { --ads-sidebar-header-background: #102030; }',
	});
	await expect(toggle).toHaveCSS('background-color', 'rgb(16, 32, 48)');
});

test('largura thin mantém a marca alinhada aos ícones com a sidebar recolhida', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await page.goto('/');
	const toggle = page.getByRole('button', { name: 'Recolher barra lateral' });
	await waitForHydration(toggle);
	await page.addStyleTag({ content: '.ads-admin-shell { --ads-sidebar-scrollbar-width: thin; }' });
	await expect(page.locator(navSelector)).toHaveCSS(
		'scrollbar-width',
		await controlValue(page, 'scrollbar-width', 'thin'),
	);

	const measure = () =>
		page.evaluate((selector) => {
			const sidebar = document.querySelector('.ads-admin-shell-sidebar-desktop')!;
			const nav = document.querySelector(selector) as HTMLElement;
			const center = (element: Element) => {
				const box = element.getBoundingClientRect();
				return box.left + box.width / 2;
			};
			return {
				logo: center(sidebar.querySelector('.ads-admin-shell-sidebar-header img')!),
				icon: center(sidebar.querySelector('.ads-sidebar-item .ads-sidebar-icon')!),
				gutter: nav.offsetWidth - nav.clientWidth,
				measured: (sidebar as HTMLElement).style.getPropertyValue('--ads-sidebar-scrollbar-size'),
			};
		}, navSelector);

	await expect
		.poll(async () => {
			const expanded = await measure();
			return Math.abs(expanded.logo - expanded.icon);
		})
		.toBeLessThanOrEqual(1);

	await toggle.click();
	await expect(page.getByRole('button', { name: 'Expandir barra lateral' })).toBeVisible();
	await expect
		.poll(async () => {
			const collapsed = await measure();
			return Math.abs(collapsed.logo - collapsed.icon);
		})
		.toBeLessThanOrEqual(1);
	const collapsed = await measure();
	expect(collapsed.measured).toBe(`${collapsed.gutter}px`);
});
