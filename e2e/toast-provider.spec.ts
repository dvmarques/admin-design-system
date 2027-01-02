import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './axe';
import { waitForHydration } from './hydration';

const startTime = new Date('2026-12-27T08:00:00');

/**
 * Abre o demo do catálogo com o relógio controlado: instala antes de navegar (a página carrega
 * com o tempo fluindo) e pausa após a hidratação, para as durações dos toasts só avançarem com
 * `page.clock.runFor`, sem sleeps arbitrários.
 */
async function openDemo(page: Page, theme?: 'light' | 'dark', controlledClock = true) {
	if (theme) {
		await page
			.context()
			.addCookies([{ name: 'ads-theme', value: theme, url: 'http://127.0.0.1:3000' }]);
	}
	if (controlledClock) await page.clock.install({ time: startTime });
	await page.goto('/catalogo/toast-provider');
	const preview = page.getByRole('region', { name: 'Demonstração interativa' });
	await waitForHydration(preview.getByRole('button', { name: 'Sucesso', exact: true }));
	if (controlledClock) await page.clock.pauseAt(new Date(startTime.getTime() + 60_000));
	return preview;
}

const viewport = (page: Page) => page.locator('.ads-toast-viewport');
const items = (page: Page) => page.locator('.ads-toast-provider-item');
const itemWith = (page: Page, text: string) => items(page).filter({ hasText: text });
const polite = (page: Page) => page.locator('[data-ads-overlay-layer="toast"] [role="status"]');
const assertive = (page: Page) => page.locator('[data-ads-overlay-layer="toast"] [role="alert"]');

async function announcementTexts(region: ReturnType<typeof polite>) {
	return region.evaluate((element) => Array.from(element.children, (child) => child.textContent));
}

/** Avança só com Tab real até o elemento receber foco (sem `.focus()` para saltar ao alvo). */
async function tabUntilFocused(page: Page, locator: ReturnType<Page['getByRole']>, max = 160) {
	for (let step = 0; step < max; step += 1) {
		if (await locator.evaluate((element) => element === document.activeElement)) return;
		await page.keyboard.press('Tab');
	}
	await expect(locator).toBeFocused();
}

test('AdsToastProvider: fila FIFO promove em ordem e a duração só conta após a promoção', async ({
	page,
}) => {
	const preview = await openDemo(page);
	await preview.getByRole('button', { name: 'Disparar 6 (fila)' }).click();

	await expect(items(page)).toHaveCount(4);
	for (const index of [1, 2, 3, 4]) {
		await expect(itemWith(page, `Notificação ${index} da fila`)).toBeVisible();
	}
	// Em fila: fora do DOM e sem anúncio.
	await expect(itemWith(page, 'Notificação 5 da fila')).toHaveCount(0);
	await expect(itemWith(page, 'Notificação 6 da fila')).toHaveCount(0);
	expect(await announcementTexts(polite(page))).toEqual([
		'Notificação 1 da fila',
		'Notificação 2 da fila',
		'Notificação 3 da fila',
		'Notificação 4 da fila',
	]);
	// A superfície visual não é região viva; quem anuncia é a região persistente.
	await expect(items(page).first()).not.toHaveAttribute('role');
	await expect(items(page).first()).not.toHaveAttribute('aria-live');

	await page.clock.runFor(3999);
	await expect(items(page)).toHaveCount(4);
	await page.clock.runFor(1);
	await expect(items(page)).toHaveCount(2);
	await expect(itemWith(page, 'Notificação 5 da fila')).toBeVisible();
	await expect(itemWith(page, 'Notificação 6 da fila')).toBeVisible();
	expect(await announcementTexts(polite(page))).toEqual([
		'Notificação 5 da fila',
		'Notificação 6 da fila',
	]);

	// Promovidos agora, os dois ainda têm a duração cheia de 4000 ms.
	await page.clock.runFor(3999);
	await expect(items(page)).toHaveCount(2);
	await page.clock.runFor(1);
	await expect(items(page)).toHaveCount(0);
	expect(await announcementTexts(polite(page))).toEqual([]);
});

test('AdsToastProvider: expiração e pausa por hover/foco retomam pelo tempo restante', async ({
	page,
}) => {
	const preview = await openDemo(page);

	await preview.getByRole('button', { name: 'Sucesso', exact: true }).click();
	const success = itemWith(page, 'Registro salvo com sucesso.');
	await expect(success).toBeVisible();
	await page.clock.runFor(2000);
	await success.hover();
	await page.clock.runFor(10_000);
	await expect(success).toBeVisible();
	await page.mouse.move(0, 0);
	await page.clock.runFor(2999);
	await expect(success).toBeVisible();
	await page.clock.runFor(1);
	await expect(success).toHaveCount(0);

	const errorButton = preview.getByRole('button', { name: 'Erro', exact: true });
	await errorButton.click();
	const error = itemWith(page, 'Falha ao salvar. Tente novamente.');
	await expect(error).toBeVisible();
	expect(await announcementTexts(assertive(page))).toEqual(['Falha ao salvar. Tente novamente.']);
	await page.clock.runFor(2000);
	await error.getByRole('button', { name: 'Fechar notificação' }).focus();
	await page.clock.runFor(10_000);
	await expect(error).toBeVisible();
	await errorButton.focus();
	await page.clock.runFor(2999);
	await expect(error).toBeVisible();
	await page.clock.runFor(1);
	await expect(error).toHaveCount(0);
});

test('AdsToastProvider: update que remove a ação focada move o foco ao fechar', async ({
	page,
}) => {
	const preview = await openDemo(page);
	const origin = preview.getByRole('button', { name: 'Atualizar removendo ação' });
	await origin.click();
	const action = page.getByRole('button', { name: 'Desfazer', exact: true });
	await action.focus();
	await expect(action).toBeFocused();

	await page.clock.runFor(1499);
	await expect(action).toBeFocused();
	await page.clock.runFor(1);
	await expect(action).toHaveCount(0);
	await expect(itemWith(page, 'Ação de desfazer removida.')).toBeVisible();
	expect(await announcementTexts(polite(page))).toEqual(['Ação de desfazer removida.']);
	const close = page.getByRole('button', { name: 'Fechar notificação' });
	await expect(close).toBeFocused();

	await page.keyboard.press('Enter');
	await expect(items(page)).toHaveCount(0);
	await expect(origin).toBeFocused();
});

test('AdsToastProvider: persistente vira sucesso no mesmo nó e expira pela duração padrão', async ({
	page,
}) => {
	const preview = await openDemo(page);
	await preview.getByRole('button', { name: 'Carregamento → sucesso' }).click();
	const loading = itemWith(page, 'Salvando registro…');
	await expect(loading).toBeVisible();
	await expect(loading).toHaveAttribute('data-variant', 'info');
	await expect(loading.getByRole('button', { name: 'Fechar notificação' })).toHaveCount(0);
	await loading.evaluate((element) => element.setAttribute('data-marker', 'mesmo-no'));

	await page.clock.runFor(1499);
	await expect(loading).toBeVisible();
	await page.clock.runFor(1);
	const success = itemWith(page, 'Registro salvo.');
	await expect(success).toBeVisible();
	await expect(success).toHaveAttribute('data-variant', 'success');
	await expect(success).toHaveAttribute('data-marker', 'mesmo-no');
	expect(await announcementTexts(polite(page))).toEqual(['Registro salvo.']);

	await page.clock.runFor(4999);
	await expect(success).toBeVisible();
	await page.clock.runFor(1);
	await expect(success).toHaveCount(0);
});

test('AdsToastProvider: Desfazer executa uma vez, dispensa e devolve o foco à origem', async ({
	page,
}) => {
	const preview = await openDemo(page);
	const itemsStatus = preview.getByRole('status');
	await expect(itemsStatus).toHaveText('Itens: Ana Souza, Bia Lima, Caio Prado');

	const remove = preview.getByRole('button', { name: 'Remover primeiro (Desfazer)' });
	await remove.focus();
	await page.keyboard.press('Enter');
	await expect(itemsStatus).toHaveText('Itens: Bia Lima, Caio Prado');
	await expect(itemWith(page, 'Ana Souza foi removido.')).toBeVisible();

	const undo = page.getByRole('button', { name: 'Desfazer', exact: true });
	await undo.focus();
	await page.keyboard.press('Enter');
	await expect(itemsStatus).toHaveText('Itens: Ana Souza, Bia Lima, Caio Prado');
	await expect(items(page)).toHaveCount(0);
	await expect(remove).toBeFocused();
});

test('AdsToastProvider: fechar pelo teclado devolve o foco a quem disparou', async ({ page }) => {
	const preview = await openDemo(page);
	const origin = preview.getByRole('button', { name: 'Sucesso', exact: true });
	await origin.focus();
	await page.keyboard.press('Enter');
	const close = page.getByRole('button', { name: 'Fechar notificação' });
	await expect(close).toBeVisible();
	await close.focus();
	await page.keyboard.press('Enter');
	await expect(items(page)).toHaveCount(0);
	await expect(origin).toBeFocused();
});

test('AdsToastProvider: F6 alterna entre modal e toast só com teclado real', async ({ page }) => {
	const preview = await openDemo(page);
	const opener = preview.getByRole('button', { name: 'Abrir diálogo com toast' });
	await tabUntilFocused(page, opener);
	await page.keyboard.press('Enter');
	const dialog = page.getByRole('dialog', { name: 'Diálogo com toast' });
	await expect(dialog).toBeVisible();
	// O relógio pausado congela o timeout do foco inicial do modal; 1 ms o libera.
	await page.clock.runFor(1);
	const dialogClose = dialog.getByRole('button', { name: 'Fechar', exact: true });
	await expect(dialogClose).toBeFocused();

	const trigger = dialog.getByRole('button', { name: 'Disparar toast no diálogo' });
	await page.keyboard.press('Tab');
	await expect(trigger).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(itemWith(page, 'Toast disparado no diálogo.')).toBeVisible();
	await expect(viewport(page)).not.toHaveAttribute('data-scrollable');
	await expect(viewport(page)).not.toHaveAttribute('tabindex');
	expect(await announcementTexts(polite(page))).toEqual(['Toast disparado no diálogo.']);
	await expect(page.locator('[data-ads-overlay-layer="toast"]')).not.toHaveAttribute('inert');
	await expect(trigger).toBeFocused();

	// O Tab continua preso ao modal: dá a volta sem alcançar o toast nem a página.
	await page.keyboard.press('Tab');
	await expect(dialogClose).toBeFocused();
	await page.keyboard.press('Shift+Tab');
	await expect(trigger).toBeFocused();

	// F6 entra nas notificações (ação primeiro); Tab cicla só entre ação e fechar.
	const undo = page.getByRole('button', { name: 'Desfazer', exact: true });
	const close = page.getByRole('button', { name: 'Fechar notificação' });
	await page.keyboard.press('F6');
	await expect(undo).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(close).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(undo).toBeFocused();
	await page.keyboard.press('Shift+Tab');
	await expect(close).toBeFocused();

	// Shift+F6 volta ao elemento lembrado do modal, sem liberar a página.
	await page.keyboard.press('Shift+F6');
	await expect(trigger).toBeFocused();
	await expect(dialog).toBeVisible();

	// F6 de novo e acionar a ação dispensa o toast e devolve o foco ao disparador no modal.
	await page.keyboard.press('F6');
	await expect(undo).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(items(page)).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await expect(dialog).toBeVisible();

	// Repetir pelo fechar: mesmo retorno seguro ao modal.
	await page.keyboard.press('Enter');
	await expect(itemWith(page, 'Toast disparado no diálogo.')).toBeVisible();
	await page.keyboard.press('F6');
	await page.keyboard.press('Tab');
	await expect(close).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(items(page)).toHaveCount(0);
	await expect(trigger).toBeFocused();

	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(opener).toBeFocused();
});

test('AdsToastProvider: origem inerte no modal, dispensar volta ao elemento lembrado', async ({
	page,
}) => {
	const preview = await openDemo(page);
	// Toast disparado da página: a origem fica inerte quando o diálogo abre.
	await preview.getByRole('button', { name: 'Sucesso', exact: true }).click();
	await expect(itemWith(page, 'Registro salvo com sucesso.')).toBeVisible();
	await preview.getByRole('button', { name: 'Abrir diálogo com toast' }).click();
	const dialog = page.getByRole('dialog', { name: 'Diálogo com toast' });
	await expect(dialog).toBeVisible();
	await page.clock.runFor(1);
	await expect(dialog.getByRole('button', { name: 'Fechar', exact: true })).toBeFocused();
	const trigger = dialog.getByRole('button', { name: 'Disparar toast no diálogo' });
	await page.keyboard.press('Tab');
	await expect(trigger).toBeFocused();

	await page.keyboard.press('F6');
	const close = page.getByRole('button', { name: 'Fechar notificação' });
	await expect(close).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(items(page)).toHaveCount(0);
	// Não cai no body nem na origem inerte: volta ao elemento lembrado do modal.
	await expect(trigger).toBeFocused();
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
});

test('AdsToastProvider: origem desconectada, dispensar volta ao modal', async ({ page }) => {
	const preview = await openDemo(page);
	const origin = preview.getByRole('button', { name: 'Sucesso', exact: true });
	await origin.click();
	await expect(itemWith(page, 'Registro salvo com sucesso.')).toBeVisible();
	await origin.evaluate((element) => element.remove());
	await preview.getByRole('button', { name: 'Abrir diálogo com toast' }).click();
	const dialog = page.getByRole('dialog', { name: 'Diálogo com toast' });
	await expect(dialog).toBeVisible();
	await page.clock.runFor(1);
	await expect(dialog.getByRole('button', { name: 'Fechar', exact: true })).toBeFocused();
	const trigger = dialog.getByRole('button', { name: 'Disparar toast no diálogo' });
	await page.keyboard.press('Tab');
	await expect(trigger).toBeFocused();

	await page.keyboard.press('F6');
	const close = page.getByRole('button', { name: 'Fechar notificação' });
	await expect(close).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(items(page)).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
});

test('AdsToastProvider: fechar removido e restaurado, refoco pausa pelo restante', async ({
	page,
}) => {
	const preview = await openDemo(page);
	const origin = preview.getByRole('button', { name: 'Remover e restaurar fechar' });
	await origin.click();
	await expect(itemWith(page, 'O fechar será removido e restaurado.')).toBeVisible();
	const close = page.getByRole('button', { name: 'Fechar notificação' });
	await close.focus();
	await page.clock.runFor(999);
	await expect(close).toBeFocused();
	await page.clock.runFor(1);
	await expect(close).toHaveCount(0);
	await expect(origin).toBeFocused();

	await page.clock.runFor(1000);
	await expect(close).toBeVisible();
	// A restauração não rouba o foco de volta.
	await expect(origin).toBeFocused();
	await page.clock.runFor(4000);
	await close.focus();
	await page.clock.runFor(10_000);
	await expect(itemWith(page, 'O fechar será removido e restaurado.')).toBeVisible();
	await origin.focus();
	await page.clock.runFor(1999);
	await expect(items(page)).toHaveCount(1);
	await page.clock.runFor(1);
	await expect(items(page)).toHaveCount(0);
});

test('AdsToastProvider: ação removida e restaurada, refoco pausa pelo restante', async ({
	page,
}) => {
	const preview = await openDemo(page);
	const origin = preview.getByRole('button', { name: 'Remover e restaurar ação' });
	await origin.click();
	await expect(itemWith(page, 'A ação será removida e restaurada.')).toBeVisible();
	const undo = page.getByRole('button', { name: 'Desfazer', exact: true });
	await undo.focus();
	await page.clock.runFor(999);
	await expect(undo).toBeFocused();
	await page.clock.runFor(1);
	await expect(undo).toHaveCount(0);
	await expect(origin).toBeFocused();

	await page.clock.runFor(1000);
	await expect(undo).toBeVisible();
	await expect(origin).toBeFocused();
	await page.clock.runFor(4000);
	await undo.focus();
	await page.clock.runFor(10_000);
	await expect(itemWith(page, 'A ação será removida e restaurada.')).toBeVisible();
	await origin.focus();
	await page.clock.runFor(1999);
	await expect(items(page)).toHaveCount(1);
	await page.clock.runFor(1);
	await expect(items(page)).toHaveCount(0);
});

test('AdsToastProvider: as seis posições posicionam a pilha', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	const preview = await openDemo(page);
	await preview.getByRole('button', { name: 'Sucesso', exact: true }).click();
	await expect(items(page)).toHaveCount(1);

	const positions = [
		'top-left',
		'top-center',
		'top-right',
		'bottom-left',
		'bottom-center',
		'bottom-right',
	] as const;
	for (const position of positions) {
		await preview.getByLabel('Posição da pilha').selectOption(position);
		await expect(viewport(page)).toHaveAttribute('data-position', position);
		const box = (await viewport(page).boundingBox())!;
		if (position.endsWith('left')) expect(Math.abs(box.x - 16)).toBeLessThanOrEqual(2);
		if (position.endsWith('right')) {
			expect(Math.abs(box.x + box.width - 1264)).toBeLessThanOrEqual(2);
		}
		if (position.endsWith('center')) {
			expect(Math.abs(box.x + box.width / 2 - 640)).toBeLessThanOrEqual(2);
		}
		if (position.startsWith('top')) expect(Math.abs(box.y - 16)).toBeLessThanOrEqual(2);
		if (position.startsWith('bottom')) {
			expect(Math.abs(box.y + box.height - 784)).toBeLessThanOrEqual(2);
		}
	}
});

test('AdsToastProvider: pilha alta em viewport estreita rola por teclado e roda', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 240 });
	const preview = await openDemo(page);
	await preview.getByRole('button', { name: 'Disparar 6 (fila)' }).click();
	await expect(items(page)).toHaveCount(4);

	const stack = viewport(page);
	await expect(stack).toHaveAttribute('data-scrollable', 'true');
	await expect(stack).toHaveAttribute('tabindex', '0');
	const region = page.getByRole('region', { name: 'Notificações' });
	await expect(region).toBeVisible();
	const geometry = await stack.evaluate((element) => {
		const styles = getComputedStyle(element);
		return {
			clientHeight: element.clientHeight,
			maxHeight: styles.maxHeight,
			overflowX: styles.overflowX,
			overflowY: styles.overflowY,
			scrollHeight: element.scrollHeight,
		};
	});
	expect(geometry.maxHeight).toBe('208px');
	expect(geometry.overflowY).toBe('auto');
	expect(geometry.overflowX).toBe('hidden');
	expect(geometry.scrollHeight).toBeGreaterThan(geometry.clientHeight);
	const box = (await stack.boundingBox())!;
	expect(box.x).toBeGreaterThanOrEqual(0);
	expect(box.x + box.width).toBeLessThanOrEqual(320);
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
		),
	).toBeLessThanOrEqual(0);

	// Teclado: a região focável rola com PageDown. O avanço do relógio libera os quadros da
	// animação de rolagem, que o relógio pausado congela.
	await region.focus();
	await expect(region).toBeFocused();
	await page.keyboard.press('PageDown');
	await page.clock.runFor(500);
	await expect.poll(() => stack.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

	// Roda sobre um toast rola a pilha.
	await stack.evaluate((element) => element.scrollTo(0, 0));
	await items(page).first().hover();
	await page.mouse.wheel(0, 300);
	await expect.poll(() => stack.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

	// O último fechar continua alcançável e entra na área visível ao receber foco.
	const lastClose = items(page).nth(3).getByRole('button', { name: 'Fechar notificação' });
	await lastClose.focus();
	await expect(lastClose).toBeFocused();
	const closeBox = (await lastClose.boundingBox())!;
	expect(closeBox.y).toBeGreaterThanOrEqual(box.y);
	expect(closeBox.y + closeBox.height).toBeLessThanOrEqual(box.y + box.height + 1);
});

test('AdsToastProvider: pilha alta rola por toque (CDP, só Chromium)', async ({
	browserName,
	page,
}) => {
	// `Input.dispatchTouchEvent` é do protocolo DevTools: só o Chromium o expõe. Teclado, roda,
	// foco, timer e anúncio da pilha rodam nos três navegadores nos demais testes deste spec.
	test.skip(
		browserName !== 'chromium',
		'Simulação de toque via CDP é exclusiva do Chromium; Firefox/WebKit cobrem teclado e roda.',
	);
	await page.setViewportSize({ width: 320, height: 240 });
	const preview = await openDemo(page);
	await preview.getByRole('button', { name: 'Disparar 6 (fila)' }).click();
	await expect(items(page)).toHaveCount(4);
	const stack = viewport(page);
	await expect(stack).toHaveAttribute('data-scrollable', 'true');
	const box = (await stack.boundingBox())!;

	// Toque: arrastar para cima sobre a pilha rola o conteúdo.
	const client = await page.context().newCDPSession(page);
	const centerX = box.x + box.width / 2;
	const startY = box.y + box.height - 40;
	await client.send('Input.dispatchTouchEvent', {
		type: 'touchStart',
		touchPoints: [{ x: centerX, y: startY, id: 1 }],
	});
	for (const step of [1, 2, 3, 4]) {
		await client.send('Input.dispatchTouchEvent', {
			type: 'touchMove',
			touchPoints: [{ x: centerX, y: startY - step * 30, id: 1 }],
		});
	}
	await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	await client.detach();
	await expect.poll(() => stack.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
});

for (const theme of ['light', 'dark'] as const) {
	test(`AdsToastProvider: axe sem violações com toasts reais no tema ${theme}`, async ({
		page,
	}) => {
		// Sem relógio controlado: o axe agenda o próprio trabalho com timers reais e não
		// progride sob o relógio falso, mesmo retomado. Os toasts são disparados de verdade e
		// auditados dentro da duração padrão.
		const preview = await openDemo(page, theme, false);
		await preview.getByRole('button', { name: 'Sucesso', exact: true }).click();
		await preview.getByRole('button', { name: 'Erro', exact: true }).click();
		await expect(items(page)).toHaveCount(2);
		expect(await announcementTexts(polite(page))).toEqual(['Registro salvo com sucesso.']);
		expect(await announcementTexts(assertive(page))).toEqual(['Falha ao salvar. Tente novamente.']);
		await expectNoAxeViolations(page);
	});
}
