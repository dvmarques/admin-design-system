'use client';

import { useId, type DetailsHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { useAdminShellContext } from './admin-shell-state.js';
import { classNames } from './class-names.js';

export interface AdsAdminShellNavigationProps extends HTMLAttributes<HTMLDivElement> {
	collapsedDensity?: 'default' | 'compact';
}
export function AdsAdminShellNavigation({
	className,
	collapsedDensity = 'default',
	...props
}: AdsAdminShellNavigationProps) {
	return (
		<div
			{...props}
			className={classNames('ads-sidebar-navigation', className)}
			data-collapsed-density={collapsedDensity}
		/>
	);
}

export interface AdsAdminShellNavigationSectionProps extends HTMLAttributes<HTMLDivElement> {
	label: string;
}
export function AdsAdminShellNavigationSection({
	label,
	children,
	className,
	...props
}: AdsAdminShellNavigationSectionProps) {
	const titleId = useId();
	return (
		<div
			{...props}
			className={classNames('ads-sidebar-section', className)}
			role="group"
			aria-labelledby={titleId}
		>
			<p id={titleId} className="ads-sidebar-section-title ads-admin-shell-sidebar-label">
				{label}
			</p>
			{children}
		</div>
	);
}

export interface AdsAdminShellNavigationGroupProps extends DetailsHTMLAttributes<HTMLDetailsElement> {
	label: string;
	icon?: ReactNode;
	active?: boolean;
}
/** Native disclosure; route matching and expansion preferences belong to the consumer. */
export function AdsAdminShellNavigationGroup({
	label,
	icon,
	active = false,
	children,
	className,
	...props
}: AdsAdminShellNavigationGroupProps) {
	const { collapsed, isDesktop, setCollapsed } = useAdminShellContext();
	return (
		<details
			{...props}
			className={classNames('ads-sidebar-group', className)}
			data-active={active ? 'true' : undefined}
		>
			<summary
				className="ads-sidebar-group-toggle"
				title={label}
				aria-label={label}
				onClick={(event) => {
					if (collapsed && isDesktop) {
						event.preventDefault();
						setCollapsed(false);
						// Keep the native toggle event so controlled consumers receive the request.
						event.currentTarget.parentElement?.setAttribute('open', '');
					}
				}}
			>
				<span aria-hidden="true" className="ads-sidebar-icon">
					{icon ?? '◇'}
				</span>
				<span className="ads-admin-shell-sidebar-label">{label}</span>
				<span aria-hidden="true" className="ads-sidebar-group-chevron" />
			</summary>
			<ul className="ads-sidebar-group-items">{children}</ul>
		</details>
	);
}

export type AdsAdminShellNavigationItemProps = HTMLAttributes<HTMLLIElement>;
/** Compose a native anchor or a router link as the child; the package never owns routing. */
export function AdsAdminShellNavigationItem({
	className,
	...props
}: AdsAdminShellNavigationItemProps) {
	return <li {...props} className={classNames('ads-sidebar-item', className)} />;
}
