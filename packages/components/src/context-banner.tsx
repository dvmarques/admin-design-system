'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import { AdsAlert, type AdsAlertVariant } from './alert.js';
import { AdsButton } from './button.js';
import { classNames } from './class-names.js';

/** Tone of a context banner. There is no `success`: a context is never good news. */
export type AdsContextBannerVariant = 'info' | 'warning' | 'danger';

const alertVariants: Record<AdsContextBannerVariant, AdsAlertVariant> = {
	info: 'info',
	warning: 'warning',
	danger: 'error',
};

export interface AdsContextBannerProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'title' | 'onClose'
> {
	/**
	 * `warning` (default) for environments such as staging, `danger` for acting on behalf of
	 * someone else, `info` for a neutral persistent context.
	 */
	variant?: AdsContextBannerVariant | undefined;
	title?: ReactNode | undefined;
	children?: ReactNode | undefined;
	/** Optional action(s), for example leaving the impersonated context. */
	actions?: ReactNode | undefined;
	/** Custom icon, or `null` to hide the default variant icon. */
	icon?: ReactNode | null | undefined;
	/**
	 * Allow dismissing the banner. Defaults to `false`: a dangerous context must stay visible
	 * while it lasts, so only enable this when hiding it is safe.
	 */
	dismissible?: boolean | undefined;
	closeLabel?: string | undefined;
	open?: boolean | undefined;
	defaultOpen?: boolean | undefined;
	onClose?: () => void | undefined;
}

/**
 * Persistent banner that signals the context the user is operating in — a staging
 * environment, impersonation, a read-only mode — so actions are not taken by mistake.
 * Place it at the top of the page or shell, above the content it applies to.
 *
 * It reuses `AdsAlert` (tokens, icon, dismissal and focus handling) with restricted
 * variants and non-dismissible defaults. It never moves focus; `danger` uses
 * `role="alert"` and the other variants `role="status"`, like `AdsAlert`. Pass
 * `role="note"` when the banner is purely persistent decoration that must not be
 * announced as a live region on every page.
 */
export function AdsContextBanner({
	variant = 'warning',
	title,
	children,
	actions,
	icon,
	dismissible = false,
	closeLabel = 'Fechar mensagem',
	open,
	defaultOpen,
	onClose,
	className,
	...props
}: AdsContextBannerProps) {
	return (
		<AdsAlert
			{...props}
			actions={actions}
			className={classNames('ads-context-banner w-full', className)}
			closeLabel={closeLabel}
			data-context-variant={variant}
			dismissible={dismissible}
			icon={icon}
			{...(defaultOpen !== undefined ? { defaultOpen } : {})}
			{...(onClose !== undefined ? { onClose } : {})}
			{...(open !== undefined ? { open } : {})}
			title={title}
			variant={alertVariants[variant]}
		>
			{children}
		</AdsAlert>
	);
}

export interface AdsPermissionNoticeProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'title' | 'onClose'
> {
	variant?: AdsContextBannerVariant | undefined;
	/** Defaults to "Sem permissão"; pass `null` to hide the title. */
	title?: ReactNode | undefined;
	/**
	 * Why the action is blocked and what the user can do instead. Defaults to a generic
	 * explanation; prefer naming the blocked action and the required access.
	 */
	children?: ReactNode | undefined;
	/** Extra action(s), rendered after the request-access button. */
	actions?: ReactNode | undefined;
	icon?: ReactNode | null | undefined;
	/** Called by the request-access button. Omit it to render no button. */
	onRequestAccess?: () => void | undefined;
	requestAccessLabel?: string | undefined;
}

/**
 * Explains an action blocked by missing permission and offers requesting access.
 * The library does not know the consumer's permission model: deciding who may do
 * what, and what requesting access does, stays with the application. Prefer this
 * explanation over a silently disabled or hidden control when the user needs to
 * understand why they cannot proceed.
 */
export function AdsPermissionNotice({
	variant = 'info',
	title = 'Sem permissão',
	children,
	actions,
	icon,
	onRequestAccess,
	requestAccessLabel = 'Solicitar acesso',
	className,
	...props
}: AdsPermissionNoticeProps) {
	const description =
		children ??
		(onRequestAccess
			? 'Você não tem permissão para realizar esta ação. Solicite acesso para continuar.'
			: 'Você não tem permissão para realizar esta ação.');
	return (
		<AdsContextBanner
			{...props}
			actions={
				onRequestAccess || actions ? (
					<>
						{onRequestAccess ? (
							<AdsButton onClick={onRequestAccess} size="sm" variant="secondary">
								{requestAccessLabel}
							</AdsButton>
						) : null}
						{actions}
					</>
				) : undefined
			}
			className={classNames('ads-permission-notice', className)}
			icon={icon}
			title={title}
			variant={variant}
		>
			{description}
		</AdsContextBanner>
	);
}
