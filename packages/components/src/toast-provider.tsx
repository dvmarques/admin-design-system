'use client';

import {
	createContext,
	useCallback,
	useContext,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import { mergeAdsLabels, useAdsContextState } from './ads-provider.js';
import { classNames } from './class-names.js';
import { OverlayPortal, restoreToastFocus, useToastRegionNavigation } from './overlay-utils.js';
import {
	AdsToastSurface,
	defaultAdsToastLabels,
	type AdsToastAction,
	type AdsToastVariant,
} from './overlay-toast.js';

/** Posição da pilha de toasts na viewport. */
export type AdsToastPosition =
	'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

/** Opções de um toast disparado por `useAdsToast`. */
export interface AdsToastOptions {
	/**
	 * Identificador do toast. Sem ele, um id único é gerado e retornado. Disparar com um id já
	 * existente substitui o conteúdo daquele toast no lugar, mantendo a posição na fila.
	 */
	id?: string;
	/** Variante semântica. Padrão: `info` (os atalhos `success`/`error`/… fixam a variante). */
	variant?: AdsToastVariant;
	/**
	 * Tempo em milissegundos até a remoção automática, contado a partir da exibição (toasts em
	 * fila não consomem duração) e pausado em hover/foco. `null` ou `Infinity` mantém o toast
	 * até o descarte manual. Sem valor, vale o `duration` do provider.
	 */
	duration?: number | null;
	/** Exibe o controle de fechar. Padrão: `true`. */
	dismissible?: boolean;
	/** Nome acessível do fechar; vence `labels.toast.close` do `AdsProvider`. */
	closeLabel?: string;
	/**
	 * Texto anunciado a tecnologias assistivas, no lugar do texto extraído da mensagem
	 * renderizada. Use para conteúdo rico ou só com ícone, ou para um anúncio mais curto que o
	 * visual. String vazia suprime o anúncio deste toast.
	 */
	announcement?: string;
	/** Ação opcional (ex.: Desfazer); acioná-la executa `onAction` e dispensa o toast. */
	action?: AdsToastAction;
	/** Chamado uma única vez quando o toast é removido, por qualquer motivo. */
	onDismiss?: () => void;
}

/** Atualização parcial de um toast existente, via `toast.update(id, options)`. */
export interface AdsToastUpdateOptions {
	/** Nova mensagem; sem valor, mantém a atual. */
	message?: ReactNode;
	/** Nova variante; sem `duration` no update, mudar a variante adota o padrão do provider. */
	variant?: AdsToastVariant;
	/** Nova duração em ms (`null`/`Infinity` = persistente); reinicia o temporizador. */
	duration?: number | null;
	dismissible?: boolean;
	closeLabel?: string;
	/**
	 * Novo texto de anúncio; sem valor, mantém o atual (inclusive um `announcement` explícito
	 * anterior, mesmo se a mensagem mudar). `null` volta à extração do texto da mensagem.
	 */
	announcement?: string | null;
	/** Nova ação; `null` remove a ação atual. */
	action?: AdsToastAction | null;
	/** Novo `onDismiss`; `null` remove o atual. */
	onDismiss?: (() => void) | null;
}

/** API imperativa retornada por `useAdsToast`. */
export interface AdsToastApi {
	/** Dispara um toast e retorna o id, para `dismiss`/`update`. */
	show: (message: ReactNode, options?: AdsToastOptions) => string;
	info: (message: ReactNode, options?: Omit<AdsToastOptions, 'variant'>) => string;
	success: (message: ReactNode, options?: Omit<AdsToastOptions, 'variant'>) => string;
	warning: (message: ReactNode, options?: Omit<AdsToastOptions, 'variant'>) => string;
	error: (message: ReactNode, options?: Omit<AdsToastOptions, 'variant'>) => string;
	/** Remove o toast; id desconhecido ou já removido é no-op. */
	dismiss: (id: string) => void;
	/** Atualiza o toast no lugar; id desconhecido ou já removido é no-op. */
	update: (id: string, options: AdsToastUpdateOptions) => void;
}

export interface AdsToastProviderProps {
	children: ReactNode;
	/** Posição da pilha. Padrão: `bottom-right`, o canto atual do `AdsToast`. */
	position?: AdsToastPosition;
	/**
	 * Máximo de toasts visíveis por vez; excedentes aguardam em fila, fora do DOM, e são
	 * promovidos em ordem de chegada. Padrão: `4`. `Infinity` mostra todos.
	 */
	maxVisible?: number;
	/**
	 * Duração padrão em ms dos toasts sem `duration` próprio. Padrão: `5000`.
	 * `null` ou `Infinity` torna os toasts persistentes por padrão.
	 */
	duration?: number | null;
}

interface ToastRecord {
	id: string;
	message: ReactNode;
	variant: AdsToastVariant;
	duration: number | null;
	dismissible: boolean;
	closeLabel: string | undefined;
	announcement: string | undefined;
	action: AdsToastAction | undefined;
	onDismiss: (() => void) | undefined;
	origin: HTMLElement | null;
	version: number;
}

interface ToastAnnouncement {
	text: string;
	variant: AdsToastVariant;
}

const DEFAULT_DURATION = 5000;
const DEFAULT_MAX_VISIBLE = 4;

const positionClasses: Record<AdsToastPosition, string> = {
	'top-left': 'left-4 top-4',
	'top-center': 'left-1/2 top-4 -translate-x-1/2 max-md:translate-x-0',
	'top-right': 'right-4 top-4',
	'bottom-left': 'bottom-4 left-4',
	'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 max-md:translate-x-0',
	'bottom-right': 'bottom-4 right-4',
};

const ToastContext = createContext<AdsToastApi | null>(null);

/** `undefined` usa o padrão; `null`, não finito ou não positivo é persistente. */
function normalizeDuration(
	value: number | null | undefined,
	fallback: number | null,
): number | null {
	if (value === undefined) return fallback;
	if (value === null || !Number.isFinite(value) || value <= 0) return null;
	return value;
}

function normalizeMaxVisible(value: number | undefined): number {
	if (value === undefined || Number.isNaN(value)) return DEFAULT_MAX_VISIBLE;
	if (value === Number.POSITIVE_INFINITY) return value;
	return Math.max(1, Math.floor(value));
}

function captureOrigin(): HTMLElement | null {
	const active = document.activeElement;
	return active instanceof HTMLElement && active !== document.body ? active : null;
}

/**
 * Texto apresentado da mensagem, para a região anunciadora: percorre o DOM renderizado sem
 * clonar nós (interativos da mensagem entram só como texto e continuam operáveis no toast
 * visual), ignora subárvores `aria-hidden` e usa `aria-label`/`alt` quando o elemento não tem
 * texto. Ação e fechar ficam fora da mensagem e não entram no anúncio.
 */
function extractAnnouncementText(root: HTMLElement): string {
	const message = root.querySelector('.ads-toast-message');
	if (!message) return '';
	const collect = (node: Node): string => {
		if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
		if (!(node instanceof Element) || node.getAttribute('aria-hidden') === 'true') return '';
		const text = Array.from(node.childNodes, collect).join(' ');
		if (text.trim()) return text;
		return node.getAttribute('aria-label') ?? node.getAttribute('alt') ?? '';
	};
	return collect(message)
		.replace(/\s+/g, ' ')
		.replace(/\s+([.,;:!?%])/g, '$1')
		.trim();
}

/** Controle que recebe o foco quando o focado some: ação, fechar e demais focáveis da mensagem. */
function eligibleControl(root: HTMLElement): HTMLElement | null {
	const preferred = root.querySelector<HTMLElement>(
		'.ads-toast-action:not([disabled]), .ads-toast-close:not([disabled])',
	);
	if (preferred) return preferred;
	const candidates = root.querySelectorAll<HTMLElement>(
		'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
	);
	return Array.from(candidates).find((candidate) => candidate.tabIndex >= 0) ?? null;
}

function AdsToastItem({
	closeLabel,
	onAnnounce,
	onAnnouncementRemove,
	onDismiss,
	record,
}: {
	closeLabel: string;
	onAnnounce: (id: string, announcement: ToastAnnouncement) => void;
	onAnnouncementRemove: (id: string) => void;
	onDismiss: (id: string) => void;
	record: ToastRecord;
}) {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const remainingRef = useRef<number | null>(record.duration);
	const versionRef = useRef(record.version);
	// O foco já esteve dentro deste toast e ainda não saiu para outro elemento: é o que permite
	// distinguir "controle focado removido" (foco cai no body) de "usuário mudou de elemento".
	const hadFocusRef = useRef(false);
	const dismiss = useCallback(() => onDismiss(record.id), [onDismiss, record.id]);
	const { origin } = record;

	// Reconcilia o foco real após cada render (conteúdo/controles podem ter mudado via update),
	// antes do efeito que arma o temporizador: se o controle focado sumiu e o foco caiu no
	// body, ele vai para outro controle do toast ou de volta a quem disparou (ou ao modal, se a
	// origem estiver inerte/desconectada); se já está em outro elemento, nada é roubado.
	// O estado `focused` é sincronizado com o foco real ao fim da reconciliação, de forma
	// idempotente: remover o controle focado sem blur não pode deixar `focused` preso em
	// `true`, senão restaurar o controle e refocá-lo não mudaria o estado e o temporizador
	// expiraria com o foco dentro. Roda quando o registro ou o estado de foco mudam; o
	// setState só dispara quando o valor realmente muda, então a segunda passagem é no-op.
	useLayoutEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const active = document.activeElement;
		if (active && root.contains(active)) {
			hadFocusRef.current = true;
		} else if (hadFocusRef.current && (!active || active === document.body)) {
			hadFocusRef.current = false;
			const target = eligibleControl(root);
			if (target) target.focus();
			else restoreToastFocus(origin);
			hadFocusRef.current = root.contains(document.activeElement);
		} else {
			hadFocusRef.current = false;
		}
		const focusInside = root.contains(document.activeElement);
		if (focused !== focusInside) setFocused(focusInside);
	}, [focused, origin, record]);

	// Anúncio: reporta o texto (explícito ou extraído do renderizado) para a região persistente
	// do provider. Só roda com o toast visível — em fila, o item nem monta, então não anuncia;
	// na promoção e no update, o novo texto substitui o nó do anúncio e é reanunciado.
	useLayoutEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const text = record.announcement ?? extractAnnouncementText(root);
		onAnnounce(record.id, { text, variant: record.variant });
	}, [onAnnounce, record.announcement, record.id, record.message, record.variant]);

	// Ao sair da pilha, o anúncio sai da região; ao desmontar com foco dentro, ele volta a quem
	// disparou o toast — ou à camada modal, se a origem estiver inerte/desconectada. Layout
	// effect: o cleanup passivo roda depois da remoção, quando o foco já caiu no body.
	useLayoutEffect(
		() => () => {
			onAnnouncementRemove(record.id);
			const root = rootRef.current;
			if (root?.contains(document.activeElement)) restoreToastFocus(origin);
		},
		[onAnnouncementRemove, origin, record.id],
	);

	// Temporizador em layout effect, depois da reconciliação de foco: a pausa lê o foco real
	// (`contains(activeElement)`) e o hover de forma independente. `update`/substituição
	// (versão nova) reinicia a duração cheia, mesmo pausado; pausar/retomar usa o restante.
	useLayoutEffect(() => {
		if (versionRef.current !== record.version) {
			versionRef.current = record.version;
			remainingRef.current = record.duration;
		}
		const focusInside = rootRef.current?.contains(document.activeElement) ?? focused;
		if (record.duration === null || hovered || focusInside) return;
		const remaining = remainingRef.current ?? record.duration;
		const startedAt = Date.now();
		const timer = window.setTimeout(dismiss, remaining);
		return () => {
			window.clearTimeout(timer);
			remainingRef.current = Math.max(0, remaining - (Date.now() - startedAt));
		};
	}, [dismiss, focused, hovered, record.duration, record.version]);

	const handleAction = useCallback(() => {
		try {
			record.action?.onAction();
		} finally {
			dismiss();
		}
	}, [dismiss, record.action]);

	return (
		<AdsToastSurface
			action={record.action}
			className="ads-toast-provider-item pointer-events-auto w-full shrink-0"
			closeLabel={closeLabel}
			dismissible={record.dismissible}
			live={false}
			onAction={handleAction}
			onBlur={(event) => {
				if (event.currentTarget.contains(event.relatedTarget as Node)) return;
				// Blur sem destino com o controle ainda no DOM é o usuário saindo (clique fora,
				// janela sem foco): libera a pausa. Com o controle já removido, é o update que o
				// tirou: a reconciliação decide para onde o foco vai, sem liberar a pausa antes.
				const target = event.target as Node;
				if (event.relatedTarget || target.isConnected) {
					hadFocusRef.current = false;
					setFocused(false);
				}
			}}
			onClose={dismiss}
			onFocus={() => {
				hadFocusRef.current = true;
				setFocused(true);
			}}
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			ref={rootRef}
			variant={record.variant}
		>
			{record.message}
		</AdsToastSurface>
	);
}

/**
 * Pilha imperativa de toasts: monte uma vez na raiz (dentro do `AdsProvider`, se houver, para
 * herdar `labels.toast`) e dispare de qualquer descendente com `useAdsToast`. Sem provider, o
 * `AdsToast` declarativo continua funcionando sozinho. Com um modal aberto, `F6`/`Shift+F6`
 * alterna o foco entre o modal e as notificações (o `Tab` continua preso a cada região).
 */
export function AdsToastProvider({
	children,
	duration,
	maxVisible,
	position = 'bottom-right',
}: AdsToastProviderProps) {
	const adsContext = useAdsContextState();
	const labels = mergeAdsLabels(defaultAdsToastLabels, adsContext?.labels.toast);
	const defaultDuration = normalizeDuration(duration, DEFAULT_DURATION);
	const visibleLimit = normalizeMaxVisible(maxVisible);
	const [records, setRecords] = useState<ToastRecord[]>([]);
	const [announcements, setAnnouncements] = useState<Record<string, ToastAnnouncement>>({});
	const [scrollable, setScrollable] = useState(false);
	useToastRegionNavigation();
	const recordsRef = useRef<ToastRecord[]>([]);
	const counterRef = useRef(0);
	const viewportRef = useRef<HTMLDivElement>(null);
	const instanceId = useId().replace(/[^a-zA-Z0-9]/g, '');

	const commit = useCallback((next: ToastRecord[]) => {
		recordsRef.current = next;
		setRecords(next);
	}, []);

	const dismiss = useCallback(
		(id: string) => {
			const record = recordsRef.current.find((item) => item.id === id);
			if (!record) return;
			commit(recordsRef.current.filter((item) => item.id !== id));
			record.onDismiss?.();
		},
		[commit],
	);

	const show = useCallback(
		(message: ReactNode, options: AdsToastOptions = {}): string => {
			const id = options.id || `ads-toast-${instanceId}-${++counterRef.current}`;
			const existing = recordsRef.current.find((item) => item.id === id);
			const record: ToastRecord = {
				id,
				message,
				variant: options.variant ?? 'info',
				duration: normalizeDuration(options.duration, defaultDuration),
				dismissible: options.dismissible ?? true,
				closeLabel: options.closeLabel || undefined,
				announcement: options.announcement,
				action: options.action,
				onDismiss: options.onDismiss,
				origin: existing ? existing.origin : captureOrigin(),
				version: (existing?.version ?? 0) + 1,
			};
			commit(
				existing
					? recordsRef.current.map((item) => (item.id === id ? record : item))
					: [...recordsRef.current, record],
			);
			return id;
		},
		[commit, defaultDuration, instanceId],
	);

	const update = useCallback(
		(id: string, options: AdsToastUpdateOptions) => {
			const existing = recordsRef.current.find((item) => item.id === id);
			if (!existing) return;
			const variant = options.variant ?? existing.variant;
			const record: ToastRecord = {
				...existing,
				message: options.message ?? existing.message,
				variant,
				duration:
					options.duration !== undefined
						? normalizeDuration(options.duration, defaultDuration)
						: variant !== existing.variant
							? defaultDuration
							: existing.duration,
				dismissible: options.dismissible ?? existing.dismissible,
				closeLabel: options.closeLabel || existing.closeLabel,
				announcement:
					options.announcement === null
						? undefined
						: (options.announcement ?? existing.announcement),
				action: options.action === null ? undefined : (options.action ?? existing.action),
				onDismiss:
					options.onDismiss === null ? undefined : (options.onDismiss ?? existing.onDismiss),
				version: existing.version + 1,
			};
			commit(recordsRef.current.map((item) => (item.id === id ? record : item)));
		},
		[commit, defaultDuration],
	);

	const api = useMemo<AdsToastApi>(
		() => ({
			show,
			info: (message, options) => show(message, { ...options, variant: 'info' }),
			success: (message, options) => show(message, { ...options, variant: 'success' }),
			warning: (message, options) => show(message, { ...options, variant: 'warning' }),
			error: (message, options) => show(message, { ...options, variant: 'error' }),
			dismiss,
			update,
		}),
		[dismiss, show, update],
	);

	const announce = useCallback((id: string, announcement: ToastAnnouncement) => {
		setAnnouncements((previous) => {
			const current = previous[id];
			if (current?.text === announcement.text && current.variant === announcement.variant) {
				return previous;
			}
			return { ...previous, [id]: announcement };
		});
	}, []);

	const removeAnnouncement = useCallback((id: string) => {
		setAnnouncements((previous) => {
			if (!(id in previous)) return previous;
			const next = { ...previous };
			delete next[id];
			return next;
		});
	}, []);

	const visible = records.slice(0, visibleLimit);

	// A pilha só vira região rolável focável quando transborda a altura máxima: sem transbordo,
	// nenhum tab stop nem landmark extra e a sombra dos toasts não é cortada. A altura do
	// conteúdo soma o `offsetHeight` dos itens (mais o gap), não o `scrollHeight`: o deslocamento
	// da animação de entrada infla o `scrollHeight` na medição e prenderia a pilha como rolável.
	useLayoutEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		const measure = () => {
			const items = viewport.querySelectorAll<HTMLElement>('.ads-toast-provider-item');
			const gap = Number.parseFloat(getComputedStyle(viewport).rowGap) || 0;
			const contentHeight =
				Array.from(items).reduce((sum, item) => sum + item.offsetHeight, 0) +
				gap * Math.max(0, items.length - 1);
			setScrollable(contentHeight > viewport.clientHeight + 1);
		};
		measure();
		window.addEventListener('resize', measure);
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
		observer?.observe(viewport);
		viewport
			.querySelectorAll('.ads-toast-provider-item')
			.forEach((item) => observer?.observe(item));
		return () => {
			window.removeEventListener('resize', measure);
			observer?.disconnect();
		};
	}, [position, records]);

	const announcementEntries = (assertive: boolean) =>
		visible.flatMap((record) => {
			const announcement = announcements[record.id];
			if (!announcement?.text || (announcement.variant === 'error') !== assertive) return [];
			return [
				<div key={`${record.id}-${announcement.variant}-${announcement.text}`}>
					{announcement.text}
				</div>,
			];
		});

	return (
		<ToastContext.Provider value={api}>
			{children}
			<OverlayPortal layer="toast">
				{/* Com toasts visíveis, a pilha é um landmark nomeado (descobrível por navegação de
				    landmarks e pelo F6 durante um modal); vazia, nenhum landmark. O tab stop da
				    região só existe quando ela rola. */}
				<div
					aria-label={visible.length > 0 ? labels.region : undefined}
					className={classNames(
						'ads-toast-viewport pointer-events-none fixed z-[var(--ads-layer-toast)] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 max-md:inset-x-4 max-md:w-auto',
						positionClasses[position],
					)}
					data-position={position}
					data-scrollable={scrollable || undefined}
					ref={viewportRef}
					role={visible.length > 0 ? 'region' : undefined}
					tabIndex={scrollable ? 0 : undefined}
				>
					{visible.map((record) => (
						<AdsToastItem
							closeLabel={record.closeLabel ?? labels.close}
							key={record.id}
							onAnnounce={announce}
							onAnnouncementRemove={removeAnnouncement}
							onDismiss={dismiss}
							record={record}
						/>
					))}
				</div>
				{/*
				 * Regiões anunciadoras persistentes, vazias na montagem: a superfície visual da
				 * pilha não é região viva, então não há anúncio duplicado. Um nó por toast visível
				 * (`aria-atomic=false`) preserva mensagens simultâneas e repetidas; erro vai para
				 * a assertive, as demais para a polite. Em fila, nada é anunciado até a promoção.
				 */}
				<div
					aria-atomic="false"
					aria-live="polite"
					className="ads-toast-announcer sr-only"
					role="status"
				>
					{announcementEntries(false)}
				</div>
				<div
					aria-atomic="false"
					aria-live="assertive"
					className="ads-toast-announcer sr-only"
					role="alert"
				>
					{announcementEntries(true)}
				</div>
			</OverlayPortal>
		</ToastContext.Provider>
	);
}

/**
 * API imperativa de toasts do `AdsToastProvider` ancestral mais próximo.
 * Sem provider, lança erro: descartar notificações silenciosamente esconderia o problema.
 */
export function useAdsToast(): AdsToastApi {
	const api = useContext(ToastContext);
	if (!api) throw new Error('useAdsToast deve ser usado dentro de <AdsToastProvider>.');
	return api;
}
