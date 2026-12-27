'use client';

import { useLayoutEffect, useRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { mergeAdsLabels, useAdsContextState } from './ads-provider.js';
import { classNames } from './class-names.js';
import { AdsIcon } from './icon.js';
import { AdsIconSlot } from './icons/slot.js';
import { OverlayPortal, restoreToastFocus, useToastRegionNavigation } from './overlay-utils.js';
import { AdsTypography } from './typography.js';

const toastVariants = {
	info: 'border-primary',
	success: 'border-success',
	warning: 'border-warning',
	error: 'border-danger',
} as const;

export type AdsToastVariant = keyof typeof toastVariants;

/** Textos de interface do toast; override parcial sobre os padrões pt-BR. */
export interface AdsToastLabels {
	/** Nome acessível do controle de fechar. Padrão: `Fechar notificação`. */
	close?: string;
	/**
	 * Nome acessível do landmark da pilha do `AdsToastProvider`, exposto enquanto há toasts
	 * visíveis (a região só vira tab stop quando rola). Padrão: `Notificações`.
	 */
	region?: string;
}

/** Interno: padrões pt-BR dos labels do toast, compartilhados com o provider. */
export const defaultAdsToastLabels = {
	close: 'Fechar notificação',
	region: 'Notificações',
} satisfies Required<AdsToastLabels>;

/** Ação opcional do toast (ex.: Desfazer); acioná-la dispensa o toast. */
export interface AdsToastAction {
	/** Texto visível e nome acessível do controle da ação. */
	label: string;
	/** Executado ao acionar a ação, antes de o toast ser dispensado. */
	onAction: () => void;
}

export interface AdsToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
	children: ReactNode;
	variant?: AdsToastVariant;
	open?: boolean;
	onClose?: () => void;
	/** Nome acessível do fechar; vence `labels.toast.close` do `AdsProvider`. */
	closeLabel?: string;
	/** Optional close-button artwork; default remains the internal close icon. */
	closeIcon?: ReactNode;
	dismissible?: boolean;
}

interface AdsToastSurfaceProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
	action?: AdsToastAction | undefined;
	children: ReactNode;
	closeIcon?: ReactNode;
	closeLabel: string;
	dismissible: boolean;
	/**
	 * Interno: com `false` (pilha do provider), a superfície visual não é região viva — quem
	 * anuncia são as regiões persistentes do provider. O solo mantém o padrão `true`.
	 */
	live?: boolean;
	onAction?: (() => void) | undefined;
	onClose?: (() => void) | undefined;
	ref?: Ref<HTMLDivElement> | undefined;
	variant: AdsToastVariant;
}

/**
 * Interno: apresentação compartilhada do toast declarativo e da pilha do `AdsToastProvider`.
 * O posicionamento (fixo solo ou viewport da pilha) vem de `className` de quem compõe.
 */
export function AdsToastSurface({
	action,
	children,
	className,
	closeIcon,
	closeLabel,
	dismissible,
	live = true,
	onAction,
	onClose,
	ref,
	variant,
	...props
}: AdsToastSurfaceProps) {
	const isError = variant === 'error';
	return (
		<div
			{...props}
			ref={ref}
			aria-atomic={live ? 'true' : undefined}
			aria-live={live ? (isError ? 'assertive' : 'polite') : undefined}
			className={classNames(
				'ads-toast flex items-start gap-3 rounded-lg border bg-surface-raised p-4 font-sans text-text shadow-lg max-md:p-3',
				toastVariants[variant],
				className,
			)}
			data-variant={variant}
			role={live ? (isError ? 'alert' : 'status') : undefined}
		>
			<AdsTypography
				as="div"
				className={live ? 'min-w-0 flex-1' : 'ads-toast-message min-w-0 flex-1'}
				variant="bodySmall"
			>
				{children}
			</AdsTypography>
			{action ? (
				<button
					className="ads-toast-action inline-flex min-h-8 shrink-0 items-center justify-center rounded-md border border-transparent bg-transparent px-2 font-sans text-sm font-medium text-primary underline-offset-2 transition-[background-color,color] duration-[var(--ads-motion-fast)] hover:bg-surface-hover hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
					onClick={onAction}
					type="button"
				>
					{action.label}
				</button>
			) : null}
			{dismissible ? (
				<button
					aria-label={closeLabel}
					className="ads-toast-close inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent bg-overlay-close-background text-overlay-close-content transition-[background-color,color,transform] duration-[var(--ads-motion-fast)] hover:bg-overlay-close-background-hover active:scale-95 motion-reduce:transform-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
					onClick={onClose}
					type="button"
				>
					{closeIcon === undefined ? (
						<AdsIcon name="close" size="sm" />
					) : closeIcon === null || typeof closeIcon === 'boolean' ? null : (
						<AdsIconSlot icon={closeIcon} size="sm" />
					)}
				</button>
			) : null}
		</div>
	);
}

/**
 * Notificação declarativa isolada, fixa no canto inferior direito. Para fila, auto-dismiss e
 * disparo imperativo, use `AdsToastProvider` com `useAdsToast`.
 */
export function AdsToast({
	children,
	className,
	closeLabel,
	closeIcon,
	dismissible = true,
	onBlur,
	onClose,
	onFocus,
	open = true,
	variant = 'info',
	...props
}: AdsToastProps) {
	const adsContext = useAdsContextState();
	useToastRegionNavigation(open);
	const rootRef = useRef<HTMLDivElement>(null);
	// O foco esteve dentro e não saiu para outro elemento: ao fechar/desmontar com um modal
	// aberto, o retorno seguro é a camada modal, não o body atrás do `inert`.
	const hadFocusRef = useRef(false);
	useLayoutEffect(() => {
		if (!open) return;
		const root = rootRef.current;
		return () => {
			const active = document.activeElement;
			if (hadFocusRef.current && (!active || active === document.body || root?.contains(active)))
				restoreToastFocus(null);
			hadFocusRef.current = false;
		};
	}, [open]);
	// Se o controle focado some numa atualização (ex.: `dismissible` desligado), o foco vai a
	// outro controle do toast ou de volta ao modal, sem roubar de quem já mudou de elemento.
	useLayoutEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const active = document.activeElement;
		if (active && root.contains(active)) {
			hadFocusRef.current = true;
		} else if (hadFocusRef.current && (!active || active === document.body)) {
			hadFocusRef.current = false;
			const candidates = root.querySelectorAll<HTMLElement>(
				'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
			);
			const target = Array.from(candidates).find((candidate) => candidate.tabIndex >= 0);
			if (target) target.focus();
			else restoreToastFocus(null);
			hadFocusRef.current = root.contains(document.activeElement);
		} else {
			hadFocusRef.current = false;
		}
	});
	if (!open) return null;
	const labels = mergeAdsLabels(defaultAdsToastLabels, adsContext?.labels.toast);
	return (
		<OverlayPortal layer="toast">
			<AdsToastSurface
				{...props}
				onBlur={(event) => {
					if (!event.currentTarget.contains(event.relatedTarget as Node)) {
						const target = event.target as Node;
						if (event.relatedTarget || target.isConnected) hadFocusRef.current = false;
					}
					onBlur?.(event);
				}}
				onFocus={(event) => {
					hadFocusRef.current = true;
					onFocus?.(event);
				}}
				ref={rootRef}
				className={classNames(
					'fixed bottom-4 right-4 z-[var(--ads-layer-toast)] w-[min(24rem,calc(100vw-2rem))] max-md:inset-x-4 max-md:bottom-4 max-md:right-auto max-md:w-auto',
					className,
				)}
				closeIcon={closeIcon}
				closeLabel={closeLabel ?? labels.close}
				dismissible={dismissible}
				onClose={onClose}
				variant={variant}
			>
				{children}
			</AdsToastSurface>
		</OverlayPortal>
	);
}
