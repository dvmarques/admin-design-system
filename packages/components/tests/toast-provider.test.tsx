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
		const item = screen.getByRole(role);
		expect(item).toHaveAttribute('aria-live', live);
		expect(item).toHaveAttribute('aria-atomic', 'true');
		expect(item).toHaveAttribute('data-variant', variant);
		expect(item).toHaveTextContent(`Mensagem ${variant}`);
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
		expect(screen.getByText('Salvo')).toBeVisible();
		expect(screen.getAllByRole('status')).toHaveLength(2);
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
		expect(screen.getByText('Um')).toBeVisible();
		expect(screen.getByText('Dois')).toBeVisible();
		expect(screen.queryByText('Três')).not.toBeInTheDocument();
		expect(screen.queryByText('Quatro')).not.toBeInTheDocument();

		// Fecha pelo botão do primeiro toast para promover o próximo da fila.
		fireEvent.click(screen.getAllByRole('button', { name: 'Fechar notificação' })[0]!);
		expect(screen.queryByText('Um')).not.toBeInTheDocument();
		expect(screen.getByText('Três')).toBeVisible();
		expect(screen.queryByText('Quatro')).not.toBeInTheDocument();
	});

	it('padrão de visíveis é 4 e valores inválidos são normalizados', () => {
		const { unmount } = setup();
		for (let index = 1; index <= 5; index += 1) show(`Toast ${index}`, { duration: null });
		expect(screen.getAllByRole('status')).toHaveLength(4);
		unmount();

		setup({ maxVisible: 0 });
		show('A', { duration: null });
		show('B', { duration: null });
		expect(screen.getAllByRole('status')).toHaveLength(1);
	});

	it('maxVisible Infinity mostra todos e fracionário é truncado', () => {
		const { unmount } = setup({ maxVisible: Number.POSITIVE_INFINITY });
		for (let index = 1; index <= 6; index += 1) show(`Toast ${index}`, { duration: null });
		expect(screen.getAllByRole('status')).toHaveLength(6);
		unmount();

		setup({ maxVisible: 2.9 });
		for (let index = 1; index <= 3; index += 1) show(`Item ${index}`, { duration: null });
		expect(screen.getAllByRole('status')).toHaveLength(2);
	});

	it('expira pela duração do provider e a do toast vence', () => {
		setup({ duration: 1000 });
		show('Padrão do provider');
		show('Própria', { duration: 3000 });
		advance(999);
		expect(screen.getByText('Padrão do provider')).toBeVisible();
		advance(1);
		expect(screen.queryByText('Padrão do provider')).not.toBeInTheDocument();
		expect(screen.getByText('Própria')).toBeVisible();
		advance(2000);
		expect(screen.queryByText('Própria')).not.toBeInTheDocument();
	});

	it('duração padrão sem prop é 5000 ms', () => {
		setup();
		show('Cinco segundos');
		advance(4999);
		expect(screen.getByText('Cinco segundos')).toBeVisible();
		advance(1);
		expect(screen.queryByText('Cinco segundos')).not.toBeInTheDocument();
	});

	it.each([
		['null', null],
		['Infinity', Number.POSITIVE_INFINITY],
		['zero', 0],
	] as const)('duração %s é persistente', (_label, duration) => {
		setup();
		show('Persistente', { duration });
		advance(60_000);
		expect(screen.getByText('Persistente')).toBeVisible();
	});

	it('provider com duração null torna persistente por padrão', () => {
		setup({ duration: null });
		show('Sem pressa');
		advance(60_000);
		expect(screen.getByText('Sem pressa')).toBeVisible();
	});

	it('temporizador só começa na promoção da fila', () => {
		setup({ maxVisible: 1 });
		show('Primeiro', { duration: 1000 });
		show('Segundo', { duration: 1000 });
		advance(1000);
		expect(screen.queryByText('Primeiro')).not.toBeInTheDocument();
		expect(screen.getByText('Segundo')).toBeVisible();
		advance(999);
		expect(screen.getByText('Segundo')).toBeVisible();
		advance(1);
		expect(screen.queryByText('Segundo')).not.toBeInTheDocument();
	});

	it('hover pausa e retoma pelo tempo restante', () => {
		setup();
		show('Pausável', { duration: 3000 });
		const item = screen.getByRole('status');
		advance(1000);
		fireEvent.mouseOver(item);
		advance(10_000);
		expect(screen.getByText('Pausável')).toBeVisible();
		fireEvent.mouseOut(item, { relatedTarget: document.body });
		advance(1999);
		expect(screen.getByText('Pausável')).toBeVisible();
		advance(1);
		expect(screen.queryByText('Pausável')).not.toBeInTheDocument();
	});

	it('foco dentro pausa e sair retoma pelo tempo restante', () => {
		setup();
		show('Com foco', { duration: 3000 });
		advance(1000);
		const close = screen.getByRole('button', { name: 'Fechar notificação' });
		act(() => close.focus());
		advance(10_000);
		expect(screen.getByText('Com foco')).toBeVisible();
		act(() => screen.getByRole('button', { name: 'Origem' }).focus());
		advance(1999);
		expect(screen.getByText('Com foco')).toBeVisible();
		advance(1);
		expect(screen.queryByText('Com foco')).not.toBeInTheDocument();
	});

	it('update transforma carregamento persistente em sucesso que expira', () => {
		setup({ duration: 2000 });
		const id = show('Salvando…', { duration: null });
		advance(10_000);
		expect(screen.getByText('Salvando…')).toBeVisible();
		act(() => toast.update(id, { message: 'Salvo', variant: 'success' }));
		const item = screen.getByRole('status');
		expect(item).toHaveAttribute('data-variant', 'success');
		expect(item).toHaveTextContent('Salvo');
		advance(1999);
		expect(screen.getByText('Salvo')).toBeVisible();
		advance(1);
		expect(screen.queryByText('Salvo')).not.toBeInTheDocument();
	});

	it('update para erro reanuncia como alert e update sem variante mantém duração reiniciada', () => {
		setup();
		const id = show('Processando', { duration: 3000 });
		advance(2000);
		act(() => toast.update(id, { message: 'Ainda processando' }));
		advance(2999);
		expect(screen.getByText('Ainda processando')).toBeVisible();
		act(() => toast.update(id, { message: 'Falhou', variant: 'error', duration: null }));
		expect(screen.getByRole('alert')).toHaveTextContent('Falhou');
		advance(60_000);
		expect(screen.getByText('Falhou')).toBeVisible();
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
		expect(screen.getByText('Temporário')).toBeVisible();
		act(() => toast.dismiss(id));
		act(() => {
			toast.dismiss(id);
			toast.update(id, { message: 'Voltou' });
		});
		expect(screen.queryByText('Temporário')).not.toBeInTheDocument();
		expect(screen.queryByText('Voltou')).not.toBeInTheDocument();
		expect(onDismiss).toHaveBeenCalledOnce();
	});

	it('id explícito repetido substitui no lugar, sem onDismiss do anterior', () => {
		setup({ maxVisible: 2 });
		const onDismiss = vi.fn();
		show('Original', { duration: null, id: 'fixo', onDismiss });
		show('Vizinho', { duration: null });
		const returned = show('Substituto', { duration: null, id: 'fixo', variant: 'success' });
		expect(returned).toBe('fixo');
		const items = screen.getAllByRole('status');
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
		expect(screen.queryByText('Registro excluído')).not.toBeInTheDocument();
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
		expect(screen.queryByText('Feito')).not.toBeInTheDocument();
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
		expect(screen.getByRole('status')).toHaveClass(
			'ads-toast-provider-item',
			'pointer-events-auto',
			'w-full',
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
		expect(screen.queryByText('Novo')).not.toBeInTheDocument();
		expect(screen.getByText('Antigo')).toBeVisible();
		advance(900);
		expect(screen.queryByText('Antigo')).not.toBeInTheDocument();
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
		const viewport = document.querySelector('.ads-toast-viewport');
		expect(viewport).not.toBeNull();
		const results = await axe.run(viewport as Element);
		expect(results.violations).toEqual([]);
	});
});
