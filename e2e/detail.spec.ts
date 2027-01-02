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

test('Página de detalhe: densidade vale pelo ancestral mais próximo e pela prop local', async ({
	page,
}) => {
	await page.goto('/catalogo/description-list');
	const gaps = await page.evaluate(() => {
		const host = document.createElement('div');
		host.innerHTML = `
			<div data-density="compact"><div data-density="comfortable">
				<dl class="ads-description-list" data-case="nested-comfortable"><div class="ads-description-item"><dt>Nome</dt><dd>Cliente</dd></div></dl>
				<ol class="ads-timeline" data-case="nested-comfortable"><li class="ads-timeline-item">Um</li><li class="ads-timeline-item">Dois</li></ol>
			</div></div>
			<div data-density="comfortable"><div data-density="compact">
				<dl class="ads-description-list" data-case="nested-compact"><div class="ads-description-item"><dt>Nome</dt><dd>Cliente</dd></div></dl>
				<ol class="ads-timeline" data-case="nested-compact"><li class="ads-timeline-item">Um</li><li class="ads-timeline-item">Dois</li></ol>
			</div></div>
			<div data-density="compact">
				<dl class="ads-description-list" data-density="comfortable" data-case="local-comfortable"><div class="ads-description-item"><dt>Nome</dt><dd>Cliente</dd></div></dl>
				<ol class="ads-timeline" data-density="comfortable" data-case="local-comfortable"><li class="ads-timeline-item">Um</li><li class="ads-timeline-item">Dois</li></ol>
			</div>
			<div data-density="comfortable">
				<dl class="ads-description-list" data-density="compact" data-case="local-compact"><div class="ads-description-item"><dt>Nome</dt><dd>Cliente</dd></div></dl>
				<ol class="ads-timeline" data-density="compact" data-case="local-compact"><li class="ads-timeline-item">Um</li><li class="ads-timeline-item">Dois</li></ol>
			</div>`;
		document.body.append(host);
		const read = (selector: string, property: 'paddingTop' | 'paddingBottom') =>
			[...host.querySelectorAll(selector)].map((element) => getComputedStyle(element)[property]);
		const result = {
			description: read('.ads-description-item', 'paddingTop'),
			timeline: read('.ads-timeline-item:first-child', 'paddingBottom'),
		};
		host.remove();
		return result;
	});
	expect(gaps.description).toEqual(['16px', '8px', '16px', '8px']);
	expect(gaps.timeline).toEqual(['24px', '14px', '24px', '14px']);
});

test('Página de detalhe: ações refluem sem overflow em grade estreita', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/catalogo/description-list');
	const overflow = await page.evaluate(() => {
		const host = document.createElement('div');
		host.style.width = '720px';
		host.innerHTML = `
			<dl class="ads-description-list" data-columns="3" data-divided="true">
				<div class="ads-description-item"><dt>Identificador</dt>
					<dd class="ads-description-value">
						<span class="ads-description-value-content">identificador-muito-longo-sem-espacos-1234567890</span>
						<span class="ads-description-actions">
							<button class="ads-button" type="button">Editar identificador principal</button>
							<button class="ads-button" type="button">Ver histórico completo</button>
							<button class="ads-button" type="button">Remover vínculo</button>
						</span>
					</dd>
				</div>
				<div class="ads-description-item"><dt>Nome</dt><dd class="ads-description-value"><span class="ads-description-value-content">Cliente Exemplo</span></dd></div>
				<div class="ads-description-item"><dt>Status</dt><dd class="ads-description-value"><span class="ads-description-value-content">Ativo</span></dd></div>
			</dl>`;
		document.body.append(host);
		const elements = [host, ...host.querySelectorAll('*')];
		const result = elements.map((element) => element.scrollWidth - element.clientWidth);
		host.remove();
		return result;
	});
	expect(Math.max(...overflow)).toBeLessThanOrEqual(0);
});

test('Página de detalhe: ponto com tom usa cor de sistema em forced-colors', async ({
	page,
	browserName,
}) => {
	test.skip(browserName === 'webkit', 'WebKit não emula forced-colors via Playwright.');
	await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
	await page.goto('/catalogo/timeline');
	const colors = await page.evaluate(() => {
		const host = document.createElement('div');
		host.innerHTML = `
			<span data-reference style="background: CanvasText; forced-color-adjust: none"></span>
			${['neutral', 'primary', 'success', 'warning', 'danger']
				.map(
					(tone) =>
						`<span class="ads-timeline-marker" data-tone="${tone}"><span class="ads-timeline-dot"></span></span>`,
				)
				.join('')}`;
		document.body.append(host);
		const reference = getComputedStyle(host.querySelector('[data-reference]')!).backgroundColor;
		const dots = [...host.querySelectorAll('.ads-timeline-dot')].map(
			(dot) => getComputedStyle(dot).backgroundColor,
		);
		host.remove();
		return { reference, dots };
	});
	expect(colors.dots).toEqual(Array(5).fill(colors.reference));
});
