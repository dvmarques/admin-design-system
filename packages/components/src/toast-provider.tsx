'use client';

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import { mergeAdsLabels, useAdsContextState } from './ads-provider.js';
import { classNames } from './class-names.js';
import { OverlayPortal } from './overlay-utils.js';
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
	action: AdsToastAction | undefined;
	onDismiss: (() => void) | undefined;
	origin: HTMLElement | null;
	version: number;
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

function AdsToastItem({
	closeLabel,
	onDismiss,
	record,
}: {
	closeLabel: string;
	onDismiss: (id: string) => void;
	record: ToastRecord;
}) {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const remainingRef = useRef<number | null>(record.duration);
	const paused = hovered || focused;
	const dismiss = useCallback(() => onDismiss(record.id), [onDismiss, record.id]);

	// Novo conteúdo/duração (show substituindo ou update) reinicia a contagem cheia.
	useEffect(() => {
		remainingRef.current = record.duration;
	}, [record.duration, record.version]);

	useEffect(() => {
		if (record.duration === null || paused) return;
		const remaining = remainingRef.current ?? record.duration;
		const startedAt = Date.now();
		const timer = window.setTimeout(dismiss, remaining);
		return () => {
			window.clearTimeout(timer);
			remainingRef.current = Math.max(0, remaining - (Date.now() - startedAt));
		};
	}, [dismiss, paused, record.duration, record.version]);

	// Se o foco estava dentro do toast removido, volta a quem o disparou (se ainda existir).
	// Layout effect: o cleanup passivo roda depois da remoção, quando o foco já caiu no body.
	const { origin } = record;
	useLayoutEffect(
		() => () => {
			const root = rootRef.current;
			if (root?.contains(document.activeElement) && origin?.isConnected) origin.focus();
		},
		[origin],
	);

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
			className="ads-toast-provider-item pointer-events-auto w-full"
			closeLabel={closeLabel}
			dismissible={record.dismissible}
			onAction={handleAction}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget as Node)) setFocused(false);
			}}
			onClose={dismiss}
			onFocus={() => setFocused(true)}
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
 * `AdsToast` declarativo continua funcionando sozinho.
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
	const recordsRef = useRef<ToastRecord[]>([]);
	const counterRef = useRef(0);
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

	return (
		<ToastContext.Provider value={api}>
			{children}
			<OverlayPortal layer="toast">
				<div
					className={classNames(
						'ads-toast-viewport pointer-events-none fixed z-[var(--ads-layer-toast)] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 max-md:inset-x-4 max-md:w-auto',
						positionClasses[position],
					)}
					data-position={position}
				>
					{records.slice(0, visibleLimit).map((record) => (
						<AdsToastItem
							closeLabel={record.closeLabel ?? labels.close}
							key={record.id}
							onDismiss={dismiss}
							record={record}
						/>
					))}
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
