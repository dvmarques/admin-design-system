import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import {
	AdsAdminShellNavigationTrigger,
	AdsAdminShellSidebar,
	AdsAdminShellSidebarToggle,
	type AdsAdminShellNavigationTriggerProps,
	type AdsAdminShellSidebarProps,
	type AdsAdminShellSidebarToggleProps,
} from './admin-shell-navigation.js';
import { AdminShellBreadcrumb } from './admin-shell-breadcrumb.js';
import {
	AdsAdminShellCommandPalette,
	AdsCommandPalette,
	type AdsAdminShellCommandPaletteProps,
} from './command-palette.js';
import { AdsAdminShellStateProvider, type AdsAdminShellStateProps } from './admin-shell-state.js';
import { classNames } from './class-names.js';
import {
	AdsAdminShellNavigation,
	AdsAdminShellNavigationSection,
	AdsAdminShellNavigationGroup,
	AdsAdminShellNavigationItem,
} from './sidebar-navigation.js';

export interface AdsAdminShellProps
	extends HTMLAttributes<HTMLDivElement>, Omit<AdsAdminShellStateProps, 'children'> {
	/** Optional layout aligning Sidebar.header with the main header on desktop. */
	layout?: 'standard' | 'sidebar-header';
	/**
	 * Paleta de comandos (Ctrl+K) integrada ao shell, alimentada pela navegação estruturada do
	 * consumidor. Informar a prop é o opt-in: o shell gerencia abertura/recentes e registra o
	 * atalho (desligável com `shortcut={false}` dentro da configuração). Sem a prop, nenhum
	 * listener global é instalado.
	 */
	commandPalette?: AdsAdminShellCommandPaletteProps | undefined;
}

function AdsAdminShellRoot({
	children,
	className,
	commandPalette,
	layout = 'standard',
	collapsed,
	defaultCollapsed,
	onCollapsedChange,
	mobileOpen,
	defaultMobileOpen,
	onMobileOpenChange,
	...props
}: AdsAdminShellProps) {
	return (
		<div
			{...props}
			className={classNames(
				'ads-admin-shell',
				layout === 'sidebar-header' && 'ads-admin-shell--sidebar-header',
				className,
			)}
		>
			<AdsAdminShellStateProvider
				collapsed={collapsed}
				defaultCollapsed={defaultCollapsed}
				defaultMobileOpen={defaultMobileOpen}
				mobileOpen={mobileOpen}
				onCollapsedChange={onCollapsedChange}
				onMobileOpenChange={onMobileOpenChange}
			>
				{children}
				{commandPalette ? <AdsAdminShellCommandPalette {...commandPalette} /> : null}
			</AdsAdminShellStateProvider>
		</div>
	);
}

export interface AdsAdminShellHeaderProps extends HTMLAttributes<HTMLElement> {
	/** Optional decorative top stripe. Numeric heights are pixels; the default is 6px. */
	topAccent?: { color: string; height?: number | string } | undefined;
}
function AdsAdminShellHeader({ className, style, topAccent, ...props }: AdsAdminShellHeaderProps) {
	const accentStyle = topAccent
		? ({
				...style,
				'--_ads-header-accent-color': topAccent.color,
				'--_ads-header-accent-height':
					typeof topAccent.height === 'number' ? `${topAccent.height}px` : topAccent.height,
			} as CSSProperties)
		: style;

	return (
		<header
			{...props}
			className={classNames(
				'ads-admin-shell-header',
				topAccent && 'ads-admin-shell-header--top-accent',
				className,
			)}
			style={accentStyle}
		/>
	);
}

export type AdsAdminShellBodyProps = HTMLAttributes<HTMLDivElement>;
function AdsAdminShellBody({ className, ...props }: AdsAdminShellBodyProps) {
	return <div {...props} className={classNames('ads-admin-shell-body', className)} />;
}

export interface AdsAdminShellMainProps extends HTMLAttributes<HTMLElement> {
	/** Optional persistent navigation trail; the consumer owns its items and route. */
	breadcrumb?: ReactNode;
}
function AdsAdminShellMain({ breadcrumb, children, className, ...props }: AdsAdminShellMainProps) {
	// No desktop o main é a região rolável: precisa ser alcançável pelo teclado mesmo sem
	// conteúdo focável. O consumidor pode sobrescrever `tabIndex`.
	const hasBreadcrumb = breadcrumb != null && typeof breadcrumb !== 'boolean';
	return (
		<main
			tabIndex={0}
			{...props}
			className={classNames(
				'ads-admin-shell-main',
				hasBreadcrumb && 'ads-admin-shell-main--breadcrumb',
				className,
			)}
		>
			{hasBreadcrumb ? <AdminShellBreadcrumb>{breadcrumb}</AdminShellBreadcrumb> : null}
			<div className="ads-admin-shell-main-content">{children}</div>
		</main>
	);
}

/** Optional document footer placed after Body, outside the scrolling Main landmark. */
export interface AdsAdminShellFooterProps extends HTMLAttributes<HTMLElement> {
	/** Content aligned to the inline start. */
	start?: ReactNode;
	/** Content aligned to the inline end. */
	end?: ReactNode;
}

function AdsAdminShellFooter({
	className,
	start,
	end,
	children,
	...props
}: AdsAdminShellFooterProps) {
	return (
		<footer {...props} className={classNames('ads-admin-shell-footer', className)}>
			{start != null ? <div className="ads-admin-shell-footer-start">{start}</div> : null}
			{children}
			{end != null ? <div className="ads-admin-shell-footer-end">{end}</div> : null}
		</footer>
	);
}

export const AdsAdminShell = Object.assign(AdsAdminShellRoot, {
	Root: AdsAdminShellRoot,
	Header: AdsAdminShellHeader,
	NavigationTrigger: AdsAdminShellNavigationTrigger,
	SidebarToggle: AdsAdminShellSidebarToggle,
	Body: AdsAdminShellBody,
	Sidebar: AdsAdminShellSidebar,
	Main: AdsAdminShellMain,
	Footer: AdsAdminShellFooter,
	Navigation: AdsAdminShellNavigation,
	NavigationSection: AdsAdminShellNavigationSection,
	NavigationGroup: AdsAdminShellNavigationGroup,
	NavigationItem: AdsAdminShellNavigationItem,
	CommandPalette: AdsCommandPalette,
});

export type { AdsAdminShellCommandPaletteProps } from './command-palette.js';
export type {
	AdsAdminShellNavigationTriggerProps,
	AdsAdminShellSidebarProps,
	AdsAdminShellSidebarToggleProps,
};
