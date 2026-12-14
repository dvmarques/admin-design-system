import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
	for (const layout of ['standard', 'sidebar-header'] as const) {
		for (const width of [390, 1280]) {
			const title = `header: faixa decorativa (${theme}, ${layout}, ${width}px)`;
			test(title, async ({ page, browserName }) => {
				await page.setViewportSize({ width, height: 844 });
				await page.goto(`/catalogo-shell?breadcrumb=${layout}&theme=${theme}&accent=1&dynamic=1`);
				await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

				const header = page.locator('.ads-admin-shell-header');
				const button = page.getByRole('button', { name: 'Alternar faixa' });
				const breadcrumb = page.getByRole('button', { name: 'Alternar breadcrumb' });
				const trail = page.getByRole('navigation', { name: 'Trilha de navegação' });
				const measure = () =>
					header.evaluate((element) => {
						const style = getComputedStyle(element);
						return {
							rect: element.getBoundingClientRect().toJSON(),
							padding: style.padding,
							border: style.borderBottom,
							position: style.position,
							top: style.top,
							shadow: style.boxShadow,
							children: element.childElementCount,
						};
					});
				const pseudo = () =>
					header.evaluate((element) => {
						const style = getComputedStyle(element, '::before');
						return {
							content: style.content,
							height: style.height,
							color: style.backgroundColor,
							pointerEvents: style.pointerEvents,
							display: style.display,
						};
					});

				for (const withBreadcrumb of [false, true]) {
					if (withBreadcrumb) {
						await breadcrumb.click();
						await expect(trail).toBeVisible();
					}
					await expect(header).not.toHaveClass(/top-accent/);
					expect((await pseudo()).content).toBe('none');
					// Measure with the pointer away: AdsButton translates by 1px on hover.
					await page.mouse.move(0, 0);
					await button.focus();
					const before = await measure();
					const buttonBefore = await button.boundingBox();

					await button.click();
					await expect(header).toHaveClass(/top-accent/);
					expect(await measure()).toEqual(before);
					await page.mouse.move(0, 0);
					await expect.poll(() => button.boundingBox()).toEqual(buttonBefore);
					expect(await pseudo()).toMatchObject({
						content: '""',
						height: '6px',
						color: 'rgb(200, 50, 100)',
						pointerEvents: 'none',
					});

					if (browserName === 'chromium') {
						await page.emulateMedia({ forcedColors: 'active' });
						expect((await pseudo()).display).toBe('none');
						await page.emulateMedia({ forcedColors: 'none' });
					}
					await button.focus();
					await expect(button).toBeFocused();
					await button.press('Enter');
					await expect(header).not.toHaveClass(/top-accent/);
					expect(await measure()).toEqual(before);
				}
			});
		}
	}
}
