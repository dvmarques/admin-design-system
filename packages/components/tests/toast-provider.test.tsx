import { useEffect } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdsProvider } from '../src/ads-provider';
import { AdsToast } from '../src/overlay-toast';
import {
	AdsToastProvider,
	useAdsToast,
	type AdsToastApi,
	type AdsToastProviderProps,
} from '../src/toast-provider';

let toast: AdsToastApi;

function Capture() {
	const api = useAdsToast();
	useEffect(() => {
		toast = api;
	});
	return null;
}

function Trigger() {
	const api = useAdsToast();
	return (
		<button onClick={() => api.success('Feito', { duration: null })} type="button">
			Salvar
		</button>
	);
}

function setup(props: Omit<AdsToastProviderProps, 'children'> = {}) {
	return render(
		<AdsToastProvider {...props}>
			<Capture />
			<button type="button">Origem</button>
		</AdsToastProvider>,
	);
}

function show(...args: Parameters<AdsToastApi['show']>) {
	let id = '';
	act(() => {
		id = toast.show(...args);
	});
	return id;
}

function advance(ms: number) {
	act(() => {
		vi.advanceTimersByTime(ms);
	});
}

/** Superfícies visuais da pilha (não são regiões vivas; quem anuncia é a região persistente). */
function visualItems() {
	return Array.from(document.querySelectorAll('.ads-toast-provider-item'));
}

function politeRegion() {
	return screen.getByRole('status');
}

function assertiveRegion() {
	return screen.getByRole('alert');
}

function announcementTexts(region: HTMLElement) {
	return Array.from(region.children, (child) => child.textContent);
}

/** O texto existe no toast visual e na região anunciadora; estas consultas miram o visual. */
function toastVisible(text: string) {
	return visualItems().some((item) =>
		item.querySelector('.ads-toast-message')?.textContent?.includes(text),
	);
}

describe('AdsToastProvider e useAdsToast', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it.each([
		['info', 'status', 'polite'],
		['success', 'status', 'polite'],
		['warning', 'status', 'polite'],
		['error', 'alert', 'assertive'],
	] as const)('anuncia %s com urgência compatível, sem roubar foco', (variant, role, live) => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		act(() => {
			toast[variant](`Mensagem ${variant}`, { duration: null });
		});
		const region = screen.getByRole(role);
		expect(region).toHaveAttribute('aria-live', live);
		expect(region).toHaveAttribute('aria-atomic', 'false');
		expect(announcementTexts(region)).toEqual([`Mensagem ${variant}`]);
		const [item] = visualItems();
		expect(item).toHaveAttribute('data-variant', variant);
		expect(item).toHaveTextContent(`Mensagem ${variant}`);
		// A superfície visual não é região viva: sem anúncio duplicado.
		expect(item).not.toHaveAttribute('role');
		expect(item).not.toHaveAttribute('aria-live');
		expect(item).not.toHaveAttribute('aria-atomic');
		expect(document.activeElement).toBe(origin);
	});

	it('show usa info por padrão, aceita ReactNode e retorna ids únicos', () => {
		setup();
		const first = show(
			<>
				<strong>Salvo</strong> com sucesso
			</>,
			{ duration: null },
		);
		const second = show('Outro', { duration: null, variant: 'warning' });
		expect(first).not.toBe(second);
		expect(toastVisible('Salvo')).toBe(true);
		expect(visualItems()).toHaveLength(2);
		expect(announcementTexts(politeRegion())).toEqual(['Salvo com sucesso', 'Outro']);
	});

	it('hook sem provider lança erro nomeando o provider', () => {
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		try {
			expect(() => render(<Capture />)).toThrow(
				'useAdsToast deve ser usado dentro de <AdsToastProvider>.',
			);
		} finally {
			consoleError.mockRestore();
		}
	});

	it('limita visíveis, mantém excedentes fora do DOM e promove em ordem', () => {
		setup({ maxVisible: 2 });
		for (const message of ['Um', 'Dois', 'Três', 'Quatro']) {
			show(message, { duration: null });
		}
		expect(toastVisible('Um')).toBe(true);
		expect(toastVisible('Dois')).toBe(true);
		expect(toastVisible('Três')).toBe(false);
		expect(toastVisible('Quatro')).toBe(false);

		// Fecha pelo botão do primeiro toast para promover o próximo da fila.
		fireEvent.click(screen.getAllByRole('button', { name: 'Fechar notificação' })[0]!);
		expect(toastVisible('Um')).toBe(false);
		expect(toastVisible('Três')).toBe(true);
		expect(toastVisible('Quatro')).toBe(false);
	});

	it('padrão de visíveis é 4 e valores inválidos são normalizados', () => {
		const { unmount } = setup();
		for (let index = 1; index <= 5; index += 1) show(`Toast ${index}`, { duration: null });
		expect(visualItems()).toHaveLength(4);
		unmount();

		setup({ maxVisible: 0 });
		show('A', { duration: null });
		show('B', { duration: null });
		expect(visualItems()).toHaveLength(1);
	});

	it('maxVisible Infinity mostra todos e fracionário é truncado', () => {
		const { unmount } = setup({ maxVisible: Number.POSITIVE_INFINITY });
		for (let index = 1; index <= 6; index += 1) show(`Toast ${index}`, { duration: null });
		expect(visualItems()).toHaveLength(6);
		unmount();

		setup({ maxVisible: 2.9 });
		for (let index = 1; index <= 3; index += 1) show(`Item ${index}`, { duration: null });
		expect(visualItems()).toHaveLength(2);
	});

	it('expira pela duração do provider e a do toast vence', () => {
		setup({ duration: 1000 });
		show('Padrão do provider');
		show('Própria', { duration: 3000 });
		advance(999);
		expect(toastVisible('Padrão do provider')).toBe(true);
		advance(1);
		expect(toastVisible('Padrão do provider')).toBe(false);
		expect(toastVisible('Própria')).toBe(true);
		advance(2000);
		expect(toastVisible('Própria')).toBe(false);
	});

	it('duração padrão sem prop é 5000 ms', () => {
		setup();
		show('Cinco segundos');
		advance(4999);
		expect(toastVisible('Cinco segundos')).toBe(true);
		advance(1);
		expect(toastVisible('Cinco segundos')).toBe(false);
	});

	it.each([
		['null', null],
		['Infinity', Number.POSITIVE_INFINITY],
		['zero', 0],
	] as const)('duração %s é persistente', (_label, duration) => {
		setup();
		show('Persistente', { duration });
		advance(60_000);
		expect(toastVisible('Persistente')).toBe(true);
	});

	it('provider com duração null torna persistente por padrão', () => {
		setup({ duration: null });
		show('Sem pressa');
		advance(60_000);
		expect(toastVisible('Sem pressa')).toBe(true);
	});

	it('temporizador só começa na promoção da fila', () => {
		setup({ maxVisible: 1 });
		show('Primeiro', { duration: 1000 });
		show('Segundo', { duration: 1000 });
		advance(1000);
		expect(toastVisible('Primeiro')).toBe(false);
		expect(toastVisible('Segundo')).toBe(true);
		advance(999);
		expect(toastVisible('Segundo')).toBe(true);
		advance(1);
		expect(toastVisible('Segundo')).toBe(false);
	});

	it('hover pausa e retoma pelo tempo restante', () => {
		setup();
		show('Pausável', { duration: 3000 });
		const [item] = visualItems();
		advance(1000);
		fireEvent.mouseOver(item);
		advance(10_000);
		expect(toastVisible('Pausável')).toBe(true);
		fireEvent.mouseOut(item, { relatedTarget: document.body });
		advance(1999);
		expect(toastVisible('Pausável')).toBe(true);
		advance(1);
		expect(toastVisible('Pausável')).toBe(false);
	});

	it('foco dentro pausa e sair retoma pelo tempo restante', () => {
		setup();
		show('Com foco', { duration: 3000 });
		advance(1000);
		const close = screen.getByRole('button', { name: 'Fechar notificação' });
		act(() => close.focus());
		advance(10_000);
		expect(toastVisible('Com foco')).toBe(true);
		act(() => screen.getByRole('button', { name: 'Origem' }).focus());
		advance(1999);
		expect(toastVisible('Com foco')).toBe(true);
		advance(1);
		expect(toastVisible('Com foco')).toBe(false);
	});

	it('update transforma carregamento persistente em sucesso que expira', () => {
		setup({ duration: 2000 });
		const id = show('Salvando…', { duration: null });
		advance(10_000);
		expect(toastVisible('Salvando…')).toBe(true);
		act(() => toast.update(id, { message: 'Salvo', variant: 'success' }));
		const [item] = visualItems();
		expect(item).toHaveAttribute('data-variant', 'success');
		expect(item).toHaveTextContent('Salvo');
		expect(announcementTexts(politeRegion())).toEqual(['Salvo']);
		advance(1999);
		expect(toastVisible('Salvo')).toBe(true);
		advance(1);
		expect(toastVisible('Salvo')).toBe(false);
	});

	it('update para erro reanuncia como alert e update sem variante mantém duração reiniciada', () => {
		setup();
		const id = show('Processando', { duration: 3000 });
		advance(2000);
		act(() => toast.update(id, { message: 'Ainda processando' }));
		advance(2999);
		expect(toastVisible('Ainda processando')).toBe(true);
		act(() => toast.update(id, { message: 'Falhou', variant: 'error', duration: null }));
		expect(announcementTexts(assertiveRegion())).toEqual(['Falhou']);
		expect(announcementTexts(politeRegion())).toEqual([]);
		advance(60_000);
		expect(toastVisible('Falhou')).toBe(true);
	});

	it('update altera ação, dismissible e onDismiss; null remove', () => {
		setup();
		const firstDismiss = vi.fn();
		const secondDismiss = vi.fn();
		const onAction = vi.fn();
		const id = show('Registro excluído', {
			action: { label: 'Desfazer', onAction },
			duration: null,
			onDismiss: firstDismiss,
		});
		expect(screen.getByRole('button', { name: 'Desfazer' })).toBeVisible();
		act(() => toast.update(id, { action: null, dismissible: false, onDismiss: secondDismiss }));
		expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Fechar notificação' })).not.toBeInTheDocument();
		act(() => toast.dismiss(id));
		expect(firstDismiss).not.toHaveBeenCalled();
		expect(secondDismiss).toHaveBeenCalledOnce();
		expect(onAction).not.toHaveBeenCalled();
	});

	it('dismiss e update de id desconhecido ou removido são no-op', () => {
		setup();
		const onDismiss = vi.fn();
		const id = show('Temporário', { duration: null, onDismiss });
		act(() => {
			toast.dismiss('inexistente');
			toast.update('inexistente', { message: 'Nada' });
		});
		expect(toastVisible('Temporário')).toBe(true);
		act(() => toast.dismiss(id));
		act(() => {
			toast.dismiss(id);
			toast.update(id, { message: 'Voltou' });
		});
		expect(toastVisible('Temporário')).toBe(false);
		expect(toastVisible('Voltou')).toBe(false);
		expect(onDismiss).toHaveBeenCalledOnce();
	});

	it('id explícito repetido substitui no lugar, sem onDismiss do anterior', () => {
		setup({ maxVisible: 2 });
		const onDismiss = vi.fn();
		show('Original', { duration: null, id: 'fixo', onDismiss });
		show('Vizinho', { duration: null });
		const returned = show('Substituto', { duration: null, id: 'fixo', variant: 'success' });
		expect(returned).toBe('fixo');
		const items = visualItems();
		expect(items).toHaveLength(2);
		expect(items[0]).toHaveTextContent('Substituto');
		expect(items[1]).toHaveTextContent('Vizinho');
		expect(onDismiss).not.toHaveBeenCalled();
	});

	it('ação executa o callback, dispensa e chama onDismiss uma vez', () => {
		setup();
		const onAction = vi.fn();
		const onDismiss = vi.fn();
		show('Registro excluído', {
			action: { label: 'Desfazer', onAction },
			duration: null,
			onDismiss,
		});
		fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
		expect(onAction).toHaveBeenCalledOnce();
		expect(onDismiss).toHaveBeenCalledOnce();
		expect(toastVisible('Registro excluído')).toBe(false);
	});

	it('fechar dispensa, chama onDismiss e devolve o foco a quem disparou', () => {
		render(
			<AdsToastProvider>
				<Trigger />
			</AdsToastProvider>,
		);
		const trigger = screen.getByRole('button', { name: 'Salvar' });
		trigger.focus();
		fireEvent.click(trigger);
		const close = screen.getByRole('button', { name: 'Fechar notificação' });
		act(() => close.focus());
		fireEvent.click(close);
		expect(toastVisible('Feito')).toBe(false);
		expect(document.activeElement).toBe(trigger);
	});

	it('onDismiss também é chamado no timeout', () => {
		setup();
		const onDismiss = vi.fn();
		show('Expira', { duration: 1000, onDismiss });
		advance(1000);
		expect(onDismiss).toHaveBeenCalledOnce();
	});

	it('labels.toast.close do AdsProvider nomeia o fechar e closeLabel do toast vence', () => {
		render(
			<AdsProvider labels={{ toast: { close: 'Dismiss notification' } }}>
				<AdsToastProvider>
					<Capture />
				</AdsToastProvider>
			</AdsProvider>,
		);
		show('Traduzido', { duration: null });
		show('Próprio', { closeLabel: 'Fechar este', duration: null });
		expect(screen.getByRole('button', { name: 'Dismiss notification' })).toBeVisible();
		expect(screen.getByRole('button', { name: 'Fechar este' })).toBeVisible();
	});

	it('AdsToast solo lê labels.toast.close e closeLabel local continua vencendo', async () => {
		vi.useRealTimers();
		render(
			<AdsProvider labels={{ toast: { close: 'Dismiss notification' } }}>
				<AdsToast> Solo traduzido</AdsToast>
			</AdsProvider>,
		);
		expect(await screen.findByRole('button', { name: 'Dismiss notification' })).toBeVisible();
	});

	it.each([
		['top-left', ['left-4', 'top-4']],
		['top-center', ['left-1/2', 'top-4']],
		['top-right', ['right-4', 'top-4']],
		['bottom-left', ['bottom-4', 'left-4']],
		['bottom-center', ['bottom-4', 'left-1/2']],
		['bottom-right', ['bottom-4', 'right-4']],
	] as const)('posição %s posiciona o viewport da pilha', (position, classes) => {
		setup({ position });
		show('Posicionado', { duration: null });
		const viewport = document.querySelector('.ads-toast-viewport');
		expect(viewport).toHaveAttribute('data-position', position);
		expect(viewport).toHaveClass('pointer-events-none', 'fixed', 'flex-col', ...classes);
		expect(visualItems()[0]).toHaveClass(
			'ads-toast-provider-item',
			'pointer-events-auto',
			'w-full',
			'shrink-0',
		);
	});

	it('posição padrão é bottom-right', () => {
		setup();
		expect(document.querySelector('.ads-toast-viewport')).toHaveAttribute(
			'data-position',
			'bottom-right',
		);
	});

	it('mudança de duration do provider vale só para toasts novos', () => {
		const { rerender } = setup({ duration: 1000 });
		show('Antigo');
		rerender(
			<AdsToastProvider duration={100}>
				<Capture />
				<button type="button">Origem</button>
			</AdsToastProvider>,
		);
		show('Novo');
		advance(100);
		expect(toastVisible('Novo')).toBe(false);
		expect(toastVisible('Antigo')).toBe(true);
		advance(900);
		expect(toastVisible('Antigo')).toBe(false);
	});

	it('provider aninhado usa a pilha mais interna', () => {
		render(
			<AdsToastProvider position="bottom-left">
				<AdsToastProvider position="top-right">
					<Capture />
				</AdsToastProvider>
			</AdsToastProvider>,
		);
		show('Interno', { duration: null });
		const viewports = document.querySelectorAll('.ads-toast-viewport');
		expect(viewports).toHaveLength(2);
		const outer = document.querySelector('[data-position="bottom-left"]');
		const inner = document.querySelector('[data-position="top-right"]');
		expect(outer).not.toHaveTextContent('Interno');
		expect(inner).toHaveTextContent('Interno');
	});

	it('renderiza filhos no servidor sem exigir DOM', () => {
		const html = renderToString(
			<AdsToastProvider>
				<p>Conteúdo do servidor</p>
			</AdsToastProvider>,
		);
		expect(html).toContain('Conteúdo do servidor');
	});

	it('pilha com ação e erro não tem violações detectáveis de acessibilidade', async () => {
		vi.useRealTimers();
		setup();
		act(() => {
			toast.error('Falha ao salvar', { duration: null });
			toast.success('Registro excluído', {
				action: { label: 'Desfazer', onAction: () => undefined },
				duration: null,
			});
		});
		const layer = document.querySelector('[data-ads-overlay-layer="toast"]');
		expect(layer).not.toBeNull();
		const results = await axe.run(layer as Element);
		expect(results.violations).toEqual([]);
	});

	it('regiões anunciadoras persistem vazias desde a montagem, fora da superfície visual', () => {
		setup();
		expect(politeRegion()).toHaveClass('ads-toast-announcer', 'sr-only');
		expect(assertiveRegion()).toHaveClass('ads-toast-announcer', 'sr-only');
		expect(announcementTexts(politeRegion())).toEqual([]);
		expect(announcementTexts(assertiveRegion())).toEqual([]);
		expect(politeRegion().closest('[data-ads-overlay-layer="toast"]')).not.toBeNull();
		show('Depois da montagem', { duration: null });
		expect(announcementTexts(politeRegion())).toEqual(['Depois da montagem']);
	});

	it('mensagens simultâneas e repetidas anunciam sem perda nem duplicação', () => {
		setup();
		act(() => {
			toast.info('Mesmo texto', { duration: null });
			toast.success('Mesmo texto', { duration: null });
			toast.error('Falha simultânea', { duration: null });
		});
		expect(announcementTexts(politeRegion())).toEqual(['Mesmo texto', 'Mesmo texto']);
		expect(announcementTexts(assertiveRegion())).toEqual(['Falha simultânea']);
		expect(visualItems()).toHaveLength(3);
	});

	it('toast em fila não anuncia; a promoção anuncia', () => {
		setup({ maxVisible: 1 });
		const first = show('Visível', { duration: null });
		show('Na fila', { duration: null, variant: 'error' });
		expect(announcementTexts(politeRegion())).toEqual(['Visível']);
		expect(announcementTexts(assertiveRegion())).toEqual([]);
		act(() => toast.dismiss(first));
		expect(announcementTexts(politeRegion())).toEqual([]);
		expect(announcementTexts(assertiveRegion())).toEqual(['Na fila']);
	});

	it('mudança de severidade no update move o anúncio de região, mesmo com o mesmo texto', () => {
		setup();
		const id = show('Resultado', { duration: null });
		expect(announcementTexts(politeRegion())).toEqual(['Resultado']);
		act(() => toast.update(id, { variant: 'error', duration: null }));
		expect(announcementTexts(politeRegion())).toEqual([]);
		expect(announcementTexts(assertiveRegion())).toEqual(['Resultado']);
		act(() => toast.update(id, { variant: 'success', duration: null }));
		expect(announcementTexts(assertiveRegion())).toEqual([]);
		expect(announcementTexts(politeRegion())).toEqual(['Resultado']);
	});

	it('update de mensagem substitui o nó do anúncio; update sem mensagem não reanuncia', () => {
		setup();
		const id = show('Antes', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: null,
		});
		const before = politeRegion().firstElementChild;
		act(() => toast.update(id, { action: null }));
		expect(politeRegion().firstElementChild).toBe(before);
		act(() => toast.update(id, { message: 'Depois' }));
		expect(politeRegion().firstElementChild).not.toBe(before);
		expect(announcementTexts(politeRegion())).toEqual(['Depois']);
	});

	it('anúncio sai da região ao dispensar e ao expirar', () => {
		setup();
		const id = show('Manual', { duration: null });
		show('Automático', { duration: 1000 });
		expect(announcementTexts(politeRegion())).toEqual(['Manual', 'Automático']);
		act(() => toast.dismiss(id));
		expect(announcementTexts(politeRegion())).toEqual(['Automático']);
		advance(1000);
		expect(announcementTexts(politeRegion())).toEqual([]);
	});

	it('conteúdo rico anuncia o texto apresentado, sem duplicar interativos nem ocultar controles', () => {
		setup();
		show(
			<>
				<strong>Salvo</strong> com <a href="/detalhes">detalhes</a>{' '}
				<span aria-hidden="true">oculto</span> <span aria-label="ícone de sucesso" />
			</>,
			{
				action: { label: 'Desfazer', onAction: () => undefined },
				duration: null,
			},
		);
		expect(announcementTexts(politeRegion())).toEqual(['Salvo com detalhes ícone de sucesso']);
		// O interativo da mensagem e os controles seguem operáveis no toast visual, uma vez só.
		expect(screen.getAllByRole('link', { name: 'detalhes' })).toHaveLength(1);
		expect(screen.getByRole('button', { name: 'Desfazer' })).toBeVisible();
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toBeVisible();
	});

	it('announcement explícito vence a extração, null volta a ela e vazio suprime', () => {
		setup();
		const id = show(<span aria-hidden="true">só ícone</span>, {
			announcement: 'Registro salvo.',
			duration: null,
		});
		expect(announcementTexts(politeRegion())).toEqual(['Registro salvo.']);
		act(() => toast.update(id, { announcement: 'Registro atualizado.' }));
		expect(announcementTexts(politeRegion())).toEqual(['Registro atualizado.']);
		act(() => toast.update(id, { announcement: null, message: 'Texto visível' }));
		expect(announcementTexts(politeRegion())).toEqual(['Texto visível']);
		act(() => toast.update(id, { announcement: '' }));
		expect(announcementTexts(politeRegion())).toEqual([]);
		expect(toastVisible('Texto visível')).toBe(true);
	});

	it('update que remove a ação focada move o foco ao fechar e reinicia a duração', () => {
		setup();
		const id = show('Registro excluído', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: 3000,
		});
		advance(2000);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		act(() => toast.update(id, { action: null }));
		expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument();
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar notificação' }));
		advance(10_000);
		expect(toastVisible('Registro excluído')).toBe(true);
		act(() => screen.getByRole('button', { name: 'Origem' }).focus());
		advance(2999);
		expect(toastVisible('Registro excluído')).toBe(true);
		advance(1);
		expect(toastVisible('Registro excluído')).toBe(false);
	});

	it('update que remove o fechar focado move o foco à ação e reinicia a duração', () => {
		setup();
		const id = show('Registro excluído', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: 3000,
		});
		advance(2000);
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		act(() => toast.update(id, { dismissible: false }));
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Desfazer' }));
		advance(10_000);
		expect(toastVisible('Registro excluído')).toBe(true);
		act(() => screen.getByRole('button', { name: 'Origem' }).focus());
		advance(2999);
		expect(toastVisible('Registro excluído')).toBe(true);
		advance(1);
		expect(toastVisible('Registro excluído')).toBe(false);
	});

	it('remoção de controle focado com hover: hover e foco pausam de forma independente', () => {
		setup();
		const id = show('Com hover', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: 3000,
		});
		const [item] = visualItems();
		fireEvent.mouseOver(item!);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		act(() => toast.update(id, { action: null }));
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar notificação' }));
		// Sai o hover, mas o foco continua dentro: segue pausado.
		fireEvent.mouseOut(item!, { relatedTarget: document.body });
		advance(10_000);
		expect(toastVisible('Com hover')).toBe(true);
		// Sai o foco: retoma pela duração cheia reiniciada no update.
		act(() => screen.getByRole('button', { name: 'Origem' }).focus());
		advance(2999);
		expect(toastVisible('Com hover')).toBe(true);
		advance(1);
		expect(toastVisible('Com hover')).toBe(false);
	});

	it('update que remove todos os controles focados devolve o foco à origem e retoma', () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		const id = show('Sem controles', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: 3000,
		});
		advance(2000);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		act(() => toast.update(id, { action: null, dismissible: false }));
		expect(document.activeElement).toBe(origin);
		advance(2999);
		expect(toastVisible('Sem controles')).toBe(true);
		advance(1);
		expect(toastVisible('Sem controles')).toBe(false);
	});

	it('restaurar o fechar removido sem blur não dessincroniza a pausa por foco', () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		const id = show('Fechar restaurado', { duration: 3000 });
		advance(1000);
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		advance(10_000);
		expect(toastVisible('Fechar restaurado')).toBe(true);
		// Remove o único controle focado (sem blur): o foco volta à origem e a contagem retoma.
		act(() => toast.update(id, { dismissible: false }));
		expect(screen.queryByRole('button', { name: 'Fechar notificação' })).not.toBeInTheDocument();
		expect(document.activeElement).toBe(origin);
		advance(1000);
		// Restaura o fechar sem roubar o foco; repetir a restauração é idempotente.
		act(() => toast.update(id, { dismissible: true }));
		act(() => toast.update(id, { dismissible: true }));
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toBeVisible();
		expect(document.activeElement).toBe(origin);
		advance(1000);
		// Refocar antes da expiração pausa de novo, além da duração cheia.
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		advance(10_000);
		expect(toastVisible('Fechar restaurado')).toBe(true);
		// Sair retoma pelo tempo restante (2000 ms), não pela duração cheia.
		act(() => origin.focus());
		advance(1999);
		expect(toastVisible('Fechar restaurado')).toBe(true);
		advance(1);
		expect(toastVisible('Fechar restaurado')).toBe(false);
	});

	it('restaurar a ação removida sem blur não dessincroniza a pausa por foco', () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		const action = { label: 'Desfazer', onAction: () => undefined };
		const id = show('Ação restaurada', { action, dismissible: false, duration: 3000 });
		advance(1000);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		advance(10_000);
		expect(toastVisible('Ação restaurada')).toBe(true);
		act(() => toast.update(id, { action: null }));
		expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument();
		expect(document.activeElement).toBe(origin);
		advance(1000);
		act(() => toast.update(id, { action }));
		act(() => toast.update(id, { action }));
		expect(screen.getByRole('button', { name: 'Desfazer' })).toBeVisible();
		expect(document.activeElement).toBe(origin);
		advance(1000);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		advance(10_000);
		expect(toastVisible('Ação restaurada')).toBe(true);
		act(() => origin.focus());
		advance(1999);
		expect(toastVisible('Ação restaurada')).toBe(true);
		advance(1);
		expect(toastVisible('Ação restaurada')).toBe(false);
	});

	it('sem controles após o update, o hover sozinho mantém a pausa até sair', () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		const id = show('Só hover', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: 3000,
		});
		const [item] = visualItems();
		fireEvent.mouseOver(item!);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		act(() => toast.update(id, { action: null, dismissible: false }));
		expect(document.activeElement).toBe(origin);
		advance(10_000);
		expect(toastVisible('Só hover')).toBe(true);
		fireEvent.mouseOut(item!, { relatedTarget: document.body });
		advance(2999);
		expect(toastVisible('Só hover')).toBe(true);
		advance(1);
		expect(toastVisible('Só hover')).toBe(false);
	});

	it('foco que já mudou para outro elemento não é roubado pelo update', () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		const id = show('Não rouba', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: 3000,
		});
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		// A troca de foco e o update acontecem no mesmo lote: quem manda é o foco real.
		act(() => {
			origin.focus();
			toast.update(id, { action: null });
		});
		expect(document.activeElement).toBe(origin);
		advance(3000);
		expect(toastVisible('Não rouba')).toBe(false);
	});

	it('foco em interativo da mensagem removido pelo update vai ao fechar', () => {
		setup();
		const id = show(<a href="/detalhes">Ver detalhes</a>, { duration: null });
		act(() => screen.getByRole('link', { name: 'Ver detalhes' }).focus());
		act(() => toast.update(id, { message: 'Detalhes fechados' }));
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar notificação' }));
	});

	it('controle focado removido ignora candidatos inelegíveis e foca o seguinte válido', () => {
		setup();
		const id = show(
			<>
				<button hidden type="button">
					Oculto
				</button>
				<div inert>
					<button type="button">Inerte</button>
				</div>
				<fieldset disabled>
					<button type="button">Desabilitado</button>
				</fieldset>
				<a href="/segundo" tabIndex={2}>
					Segundo válido
				</a>
				<button tabIndex={1} type="button">
					Recusa o foco
				</button>
			</>,
			{
				action: { label: 'Desfazer', onAction: () => undefined },
				duration: null,
			},
		);
		// Elegível na ordem de tabulação, mas o foco não muda para ele: a busca continua.
		vi.spyOn(screen.getByRole('button', { name: 'Recusa o foco' }), 'focus').mockImplementation(
			() => undefined,
		);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		// Ação removida: o fechar tem prioridade sobre os interativos da mensagem.
		act(() => toast.update(id, { action: null }));
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar notificação' }));
		// Fechar removido: oculto, inerte e desabilitado (fieldset) são pulados, assim como o
		// candidato que não aceita o foco; sobra o seguinte válido.
		act(() => toast.update(id, { dismissible: false }));
		expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Segundo válido' }));
	});

	it('sem candidato elegível após o update, o foco volta à origem válida e retoma', () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		const id = show(
			<>
				<button hidden type="button">
					Oculto
				</button>
				<div inert>
					<button type="button">Inerte</button>
				</div>
				<fieldset disabled>
					<button type="button">Desabilitado</button>
				</fieldset>
			</>,
			{
				action: { label: 'Desfazer', onAction: () => undefined },
				duration: 3000,
			},
		);
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		act(() => toast.update(id, { action: null, dismissible: false }));
		expect(document.activeElement).toBe(origin);
		advance(2999);
		expect(toastVisible('Oculto')).toBe(true);
		advance(1);
		expect(toastVisible('Oculto')).toBe(false);
	});

	it('origem desconectada: foco cai no body e o temporizador não fica preso', () => {
		const { rerender } = setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		const id = show('Sem origem', {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: 3000,
		});
		act(() => screen.getByRole('button', { name: 'Desfazer' }).focus());
		rerender(
			<AdsToastProvider>
				<Capture />
			</AdsToastProvider>,
		);
		expect(origin.isConnected).toBe(false);
		act(() => toast.update(id, { action: null, dismissible: false }));
		expect(document.activeElement).toBe(document.body);
		advance(3000);
		expect(toastVisible('Sem origem')).toBe(false);
	});

	it('dismiss programático com foco dentro devolve o foco à origem', () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		const id = show('Programático', { duration: null });
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		act(() => toast.dismiss(id));
		expect(document.activeElement).toBe(origin);
	});

	it('desmontar o provider com toast focado devolve o foco à origem fora dele', () => {
		const { rerender } = render(
			<>
				<button type="button">Origem</button>
				<AdsToastProvider>
					<Capture />
				</AdsToastProvider>
			</>,
		);
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		show('Focado', { duration: null });
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		rerender(<button type="button">Origem</button>);
		expect(document.activeElement).toBe(origin);
		expect(visualItems()).toHaveLength(0);
	});

	it('desmontar provider e origem juntos não lança e o foco cai no body', () => {
		const { unmount } = setup();
		screen.getByRole('button', { name: 'Origem' }).focus();
		show('Focado', { duration: null });
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		unmount();
		expect(document.activeElement).toBe(document.body);
	});

	it('hover e foco combinados: sair de um só não retoma a contagem', () => {
		setup();
		show('Combinado', { duration: 3000 });
		const [item] = visualItems();
		advance(1000);
		fireEvent.mouseOver(item!);
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		fireEvent.mouseOut(item!, { relatedTarget: document.body });
		advance(10_000);
		expect(toastVisible('Combinado')).toBe(true);
		act(() => screen.getByRole('button', { name: 'Origem' }).focus());
		advance(1999);
		expect(toastVisible('Combinado')).toBe(true);
		advance(1);
		expect(toastVisible('Combinado')).toBe(false);
	});

	it('pilha que transborda vira região rolável focável com label do AdsProvider', () => {
		render(
			<AdsProvider labels={{ toast: { region: 'Notifications' } }}>
				<AdsToastProvider>
					<Capture />
				</AdsToastProvider>
			</AdsProvider>,
		);
		const viewport = document.querySelector('.ads-toast-viewport') as HTMLElement;
		// Vazia, a pilha não é landmark; com toast visível, é região nomeada sem tab stop.
		expect(viewport).not.toHaveAttribute('role');
		show('Alto', { duration: null });
		expect(screen.getByRole('region', { name: 'Notifications' })).toBe(viewport);
		expect(viewport).not.toHaveAttribute('tabindex');
		const [item] = visualItems();
		Object.defineProperties(viewport, {
			clientHeight: { configurable: true, value: 100 },
		});
		Object.defineProperty(item, 'offsetHeight', { configurable: true, value: 400 });
		fireEvent(window, new Event('resize'));
		expect(viewport).toHaveAttribute('data-scrollable', 'true');
		expect(viewport).toHaveAttribute('tabindex', '0');
		expect(screen.getByRole('region', { name: 'Notifications' })).toBe(viewport);
		Object.defineProperty(item, 'offsetHeight', { configurable: true, value: 100 });
		fireEvent(window, new Event('resize'));
		expect(viewport).not.toHaveAttribute('data-scrollable');
		// Sem transbordo o landmark permanece, mas o tab stop da região some.
		expect(viewport).toHaveAttribute('role', 'region');
		expect(viewport).not.toHaveAttribute('tabindex');
	});

	it('ResizeObserver reavalia o transbordo quando o conteúdo muda de altura', () => {
		const callbacks: ResizeObserverCallback[] = [];
		class FakeResizeObserver {
			constructor(callback: ResizeObserverCallback) {
				callbacks.push(callback);
			}
			observe() {}
			unobserve() {}
			disconnect() {}
		}
		vi.stubGlobal('ResizeObserver', FakeResizeObserver);
		try {
			setup();
			show('Observado', { duration: null });
			const viewport = document.querySelector('.ads-toast-viewport') as HTMLElement;
			const [item] = visualItems();
			Object.defineProperties(viewport, {
				clientHeight: { configurable: true, value: 100 },
			});
			Object.defineProperty(item, 'offsetHeight', { configurable: true, value: 400 });
			act(() => callbacks.forEach((callback) => callback([], {} as ResizeObserver)));
			expect(viewport).toHaveAttribute('data-scrollable', 'true');
		} finally {
			vi.unstubAllGlobals();
		}
	});
});
