'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Measures the opt-in strip and the natural header height without changing the server API. */
export function AdminShellBreadcrumb({ children }: { children: ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const strip = ref.current;
		const main = strip?.parentElement;
		const header = main
			?.closest('.ads-admin-shell')
			?.querySelector<HTMLElement>(':scope > .ads-admin-shell-header');
		if (!strip || !main) return;

		const update = () => {
			main.style.setProperty(
				'--ads-admin-shell-breadcrumb-height',
				`${strip.getBoundingClientRect().height}px`,
			);
			main.style.setProperty(
				'--ads-admin-shell-header-height',
				`${header?.getBoundingClientRect().height ?? 0}px`,
			);
		};
		update();

		const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
		observer?.observe(strip);
		if (header) observer?.observe(header);
		window.addEventListener('resize', update);

		// A target already inside the viewport can still be hidden under the sticky strip.
		const revealFocus = (event: FocusEvent) => {
			const target = event.target;
			if (!(target instanceof HTMLElement) || target === main || strip.contains(target)) return;
			const bounds = target.getBoundingClientRect();
			const bottom = strip.getBoundingClientRect().bottom;
			if (bounds.top < bottom && bounds.bottom > 0) {
				target.scrollIntoView({ block: 'start', inline: 'nearest' });
			}
		};
		main.addEventListener('focusin', revealFocus);

		return () => {
			observer?.disconnect();
			window.removeEventListener('resize', update);
			main.removeEventListener('focusin', revealFocus);
			main.style.removeProperty('--ads-admin-shell-breadcrumb-height');
			main.style.removeProperty('--ads-admin-shell-header-height');
		};
	}, []);

	return (
		<div className="ads-admin-shell-breadcrumb" ref={ref}>
			{children}
		</div>
	);
}
