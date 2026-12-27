import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import type { AdsDensity } from './ads-provider.js';
import { classNames } from './class-names.js';

/**
 * Densidade das células. Import só de tipo: módulo apresentacional, sem `'use client'`, para as
 * partes da tabela seguirem em Server Components; só a raiz lê o contexto.
 */
export type AdsTableDensity = AdsDensity;

export type AdsTableHeadProps = HTMLAttributes<HTMLTableSectionElement>;
export function AdsTableHead({ className, ...props }: AdsTableHeadProps) {
	return <thead {...props} className={classNames('ads-table-head bg-surface-muted', className)} />;
}

export type AdsTableBodyProps = HTMLAttributes<HTMLTableSectionElement>;
export function AdsTableBody({ className, ...props }: AdsTableBodyProps) {
	return (
		<tbody {...props} className={classNames('ads-table-body divide-y divide-border', className)} />
	);
}

export interface AdsTableRowProps extends HTMLAttributes<HTMLTableRowElement> {
	/** Quando `false`, omite o realce de hover (cabeçalho e linhas não interativas). Padrão: `true`. */
	interactive?: boolean;
}

export function AdsTableRow({ className, interactive = true, ...props }: AdsTableRowProps) {
	return (
		<tr
			{...props}
			className={classNames(
				'ads-table-row transition-colors',
				interactive && 'hover:bg-surface-hover',
				className,
			)}
		/>
	);
}

export type AdsTableAlignment = 'start' | 'center' | 'end';

export interface AdsTableHeaderProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
	align?: AdsTableAlignment;
}

const alignment = {
	start: 'text-left',
	center: 'text-center',
	end: 'text-right',
} as const;

export function AdsTableHeader({
	align = 'start',
	className,
	scope = 'col',
	...props
}: AdsTableHeaderProps) {
	return (
		<th
			{...props}
			scope={scope}
			className={classNames(
				'ads-table-header border-b border-border px-[var(--ads-density-cell-padding-x)] py-[var(--ads-density-cell-padding-y)] font-semibold text-text-primary',
				alignment[align],
				className,
			)}
		/>
	);
}

export interface AdsTableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
	align?: AdsTableAlignment;
}

export function AdsTableCell({ align = 'start', className, ...props }: AdsTableCellProps) {
	return (
		<td
			{...props}
			className={classNames(
				'ads-table-cell px-[var(--ads-density-cell-padding-x)] py-[var(--ads-density-cell-padding-y)] align-middle',
				alignment[align],
				className,
			)}
		/>
	);
}

export type AdsTableCaptionProps = HTMLAttributes<HTMLTableCaptionElement>;
export function AdsTableCaption({ className, ...props }: AdsTableCaptionProps) {
	return (
		<caption
			{...props}
			className={classNames('ads-table-caption mb-3 text-left text-sm text-text-muted', className)}
		/>
	);
}
