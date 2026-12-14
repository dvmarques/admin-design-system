import { expect, test } from '@playwright/test';

for (const layout of ['standard', 'sidebar-header'] as const) {
	for (const theme of ['light', 'dark'] as const) {
		test(`breadcrumb persistente: ${layout}, ${theme}`, async ({ page }) => {
			await page.setViewportSize({ width: 1280, height: 800 });
			await page.goto(`/catalogo-shell?breadcrumb=${layout}&theme=${theme}&detail=1`);
			const header = page.locator('.ads-admin-shell-header');
			const main = page.getByRole('main');
			const strip = page.locator('.ads-admin-shell-breadcrumb');
			const trail = page.getByRole('navigation', { name: 'Trilha de navegação' });
			await expect(trail.locator('[aria-current="page"]')).toHaveText('Detalhe do cliente');
			await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
			await expect(main).toHaveCount(1);
			await expect(header).toHaveCSS('box-shadow', 'none');
			await expect(strip).not.toHaveCSS('box-shadow', 'none');

			const aligned = async () => {
				const headerBox = (await header.boundingBox())!;
				const mainBox = (await main.boundingBox())!;
				const stripBox = (await strip.boundingBox())!;
				return (
					Math.abs(stripBox.y - (headerBox.y + headerBox.height)) <= 1 &&
					Math.abs(stripBox.x - mainBox.x) <= 1
				);
			};
			await expect.poll(aligned).toBe(true);
			await main.evaluate((element) => element.scrollTo(0, 500));
			await expect.poll(aligned).toBe(true);
			await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
			await page.getByRole('button', { name: 'Recolher barra lateral' }).click();
			await expect.poll(aligned).toBe(true);
			await expect(page.getByRole('contentinfo')).toBeInViewport();

			await page.setViewportSize({ width: 320, height: 800 });
			await header.evaluate((element) => {
				element.style.minHeight = '9rem';
			});
			await page.evaluate(() => window.scrollTo(0, 500));
			await expect.poll(aligned).toBe(true);
			await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
			expect(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
				),
			).toBe(true);
			const trigger = page.getByRole('button', { name: 'Abrir navegação' });
			await trigger.click();
			await expect(page.getByRole('dialog')).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(trigger).toBeFocused();

			const link = trail.getByRole('link', { name: 'Clientes' });
			await link.focus();
			await expect(link).toBeFocused();
			await link.click();
			await expect(trail.locator('[aria-current="page"]')).toHaveText('Clientes');
			await page.getByRole('link', { name: 'Abrir detalhe' }).click();
			await expect(trail.locator('[aria-current="page"]')).toHaveText('Detalhe do cliente');
		});
	}
}

for (const width of [320, 1280]) {
	test(`foco do conteúdo não fica sob o breadcrumb (${width}px)`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto('/catalogo-shell?breadcrumb=standard&detail=1');
		const main = page.getByRole('main');
		const strip = page.locator('.ads-admin-shell-breadcrumb');
		const target = page.getByRole('button', { name: 'Registro 10', exact: true });
		const next = page.getByRole('button', { name: 'Registro 11', exact: true });
		await expect(target).toBeVisible();
		await expect
			.poll(() =>
				main.evaluate((element) =>
					element.style.getPropertyValue('--ads-admin-shell-header-height'),
				),
			)
			.not.toBe('');

		// Isolate focus-driven scrolling from the demo's smooth-scroll animation.
		await main.evaluate((element) => {
			document.documentElement.style.scrollBehavior = 'auto';
			element.style.scrollBehavior = 'auto';
		});

		// Put the previous tab stop partially behind the strip, with the next one visible.
		await target.evaluate((element) => {
			const main = element.closest('main')!;
			const strip = main.querySelector('.ads-admin-shell-breadcrumb')!;
			const offset =
				element.getBoundingClientRect().top - strip.getBoundingClientRect().bottom + 10;
			if (window.innerWidth >= 768) main.scrollTop += offset;
			else window.scrollBy(0, offset);
		});
		await next.evaluate((element) => element.focus({ preventScroll: true }));
		await expect(next).toBeFocused();
		await expect
			.poll(async () => (await target.boundingBox())!.y - (await strip.boundingBox())!.y)
			.toBeLessThan((await strip.boundingBox())!.height);
		await page.keyboard.press('Shift+Tab');
		await expect(target).toBeFocused();
		await expect
			.poll(async () => (await target.boundingBox())!.y - (await strip.boundingBox())!.y)
			.toBeGreaterThanOrEqual((await strip.boundingBox())!.height - 1);

		// Focus inside a fixed ancestor must not change the scroll position.
		const before = await main.evaluate((element) => [element.scrollTop, window.scrollY]);
		await main.evaluate((element) => {
			const fixed = document.createElement('div');
			fixed.style.cssText = 'position: fixed; top: 1px; left: 20px';
			const button = document.createElement('button');
			button.textContent = 'Ação fixa';
			fixed.append(button);
			element.append(fixed);
			button.focus({ preventScroll: true });
		});
		await expect(page.getByRole('button', { name: 'Ação fixa' })).toBeFocused();
		expect(await main.evaluate((element) => [element.scrollTop, window.scrollY])).toEqual(before);
	});
}

test('reconecta a medição quando o header é substituído no mobile', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 });
	await page.goto('/catalogo-shell?breadcrumb=standard&detail=1');
	const main = page.getByRole('main');
	const header = page.locator('.ads-admin-shell-header');
	const measured = () =>
		main.evaluate((element) => element.style.getPropertyValue('--ads-admin-shell-header-height'));
	await expect.poll(measured).not.toBe('');
	await header.evaluate((element) => {
		const replacement = element.cloneNode(true) as HTMLElement;
		replacement.style.height = '100px';
		element.replaceWith(replacement);
	});
	await expect.poll(measured).toBe('100px');
	await header.evaluate((element) => {
		element.style.height = '120px';
	});
	await expect.poll(measured).toBe('120px');
});

for (const width of [390, 1280]) {
	for (const theme of ['light', 'dark'] as const) {
		test(`breadcrumb dinâmico preserva conteúdo (${width}px, ${theme})`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto(`/catalogo-shell?breadcrumb=standard&dynamic=1&theme=${theme}`);
			const main = page.getByRole('main');
			const header = page.locator('.ads-admin-shell-header');
			const content = main.locator('.ads-admin-shell-main-content');
			const strip = main.locator('.ads-admin-shell-breadcrumb');
			const toggle = page.getByRole('button', { name: 'Alternar breadcrumb' });
			await expect(content).toHaveCSS('display', 'contents');
			await expect(strip).toHaveCount(0);
			const originalPadding = await main.evaluate(
				(element) => getComputedStyle(element).paddingLeft,
			);
			const originalShadow = await header.evaluate(
				(element) => getComputedStyle(element).boxShadow,
			);
			await page.getByRole('button', { name: 'Contagem: 0' }).click();
			const count = page.getByRole('button', { name: 'Contagem: 1' });
			await count.evaluate((element) => {
				element.dataset.identityProbe = 'original';
			});
			for (let cycle = 0; cycle < 2; cycle += 1) {
				await toggle.click();
				await expect(strip).toBeVisible();
				await expect(main).toHaveCSS('padding-left', '0px');
				await expect(content).toHaveCSS('padding-left', originalPadding);
				await expect(header).toHaveCSS('box-shadow', 'none');
				await expect(count).toBeVisible();
				await expect(count).toHaveAttribute('data-identity-probe', 'original');
				await toggle.click();
				await expect(strip).toHaveCount(0);
				await expect(content).toHaveCSS('display', 'contents');
				await expect(main).toHaveCSS('padding-left', originalPadding);
				await expect(header).toHaveCSS('box-shadow', originalShadow);
				await expect(count).toBeVisible();
				await expect(count).toHaveAttribute('data-identity-probe', 'original');
			}
			await expect(main).toHaveCount(1);
		});
	}
}
