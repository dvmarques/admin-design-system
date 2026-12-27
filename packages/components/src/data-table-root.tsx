'use client';

import type { HTMLAttributes, TableHTMLAttributes } from 'react';
import { useAdsContextState } from './ads-provider.js';
import { classNames } from './class-names.js';
import type { AdsTableDensity } from './data-table.js';

export interface AdsTableProps extends TableHTMLAttributes<HTMLTableElement> {
	/**
	 * Densidade das células. Só define `data-density`; sem a prop, vale a do `AdsProvider`, a
	 * herdada de um ancestral com `data-density` ou a confortável (padrão).
	 */
	density?: AdsTableDensity;
	/** Alterna a cor de fundo das linhas do corpo. */
	striped?: boolean;
	/** Permite quebrar texto longo nas células e reduzir a largura intrínseca. */
	wrap?: boolean;
	containerClassName?: string;
	/** HTML attributes for the scroll container, for example to make it a labelled, focusable region. */
	containerProps?: Omit<
		HTMLAttributes<HTMLDivElement>,
		'className' | 'children' | 'dangerouslySetInnerHTML'
	>;
}

/**
 * Raiz da tabela: único módulo cliente da família (lê a `density` do `AdsProvider`); as partes
 * apresentacionais ficam em `data-table.tsx`, sem diretiva, para Server Components.
 */
export function AdsTable({
	className,
	containerClassName,
	containerProps,
	density,
	striped,
	wrap,
	...props
}: AdsTableProps) {
	const adsContext = useAdsContextState();
	const effectiveDensity = density ?? adsContext?.density;
	return (
		<div
			{...containerProps}
			className={classNames('ads-table-container w-full overflow-x-auto', containerClassName)}
		>
			<table
				{...props}
				data-density={effectiveDensity}
				data-striped={striped ? '' : undefined}
				data-wrap={wrap ? '' : undefined}
				className={classNames(
					wrap
						? 'ads-table w-full border-collapse text-left text-sm text-text'
						: 'ads-table w-full min-w-max border-collapse text-left text-sm text-text',
					className,
				)}
			/>
		</div>
	);
}
