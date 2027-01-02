import type { HTMLAttributes, ReactNode } from 'react';
import type { AdsDensity } from './ads-provider.js';
import { classNames } from './class-names.js';

export interface AdsDescriptionListProps extends HTMLAttributes<HTMLDListElement> {
	/**
	 * Densidade dos pares. Só define `data-density`; sem a prop, vale a herdada de um
	 * ancestral com `data-density` ou a confortável (padrão).
	 */
	density?: AdsDensity | undefined;
	/** Colunas em telas largas (1 a 3); em telas estreitas, sempre uma. Padrão: 1. */
	columns?: 1 | 2 | 3 | undefined;
	/** Separadores entre os itens. Padrão: `true`. */
	divided?: boolean | undefined;
}

/**
 * Pares rótulo/valor de uma página de detalhe, com semântica `dl`/`dt`/`dd`.
 * Componha com `AdsDescriptionItem`; valores ricos (badge, link, avatar) vão como
 * filhos do item. Server Component: sem estado nem listener.
 */
export function AdsDescriptionList({
	children,
	className,
	columns = 1,
	density,
	divided = true,
	...props
}: AdsDescriptionListProps) {
	return (
		<dl
			{...props}
			className={classNames('ads-description-list', className)}
			data-columns={columns}
			data-density={density}
			data-divided={divided || undefined}
		>
			{children}
		</dl>
	);
}

export interface AdsDescriptionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
	/** Rótulo do par (`dt`). */
	label: ReactNode;
	/** Valor do par (`dd`); ausente ou vazio exibe `emptyValue`. */
	children?: ReactNode | undefined;
	/** Texto auxiliar abaixo do valor, por exemplo a origem ou a última atualização. */
	description?: ReactNode | undefined;
	/** Ação(ões) do item, por exemplo editar o campo. */
	actions?: ReactNode | undefined;
	/** Ocupa a linha inteira da grade, mesmo com várias colunas. */
	fullWidth?: boolean | undefined;
	/** Exibido quando não há valor. Padrão: `—`. */
	emptyValue?: ReactNode | undefined;
}

/** Um par rótulo/valor de `AdsDescriptionList`. */
export function AdsDescriptionItem({
	actions,
	children,
	className,
	description,
	emptyValue = '—',
	fullWidth = false,
	label,
	...props
}: AdsDescriptionItemProps) {
	const empty = children === undefined || children === null || children === '';
	return (
		<div
			{...props}
			className={classNames('ads-description-item', className)}
			data-full-width={fullWidth || undefined}
		>
			<dt className="ads-description-term">{label}</dt>
			<dd className="ads-description-value">
				<span className="ads-description-value-content">
					{empty ? <span className="ads-description-empty">{emptyValue}</span> : children}
				</span>
				{actions ? <span className="ads-description-actions">{actions}</span> : null}
			</dd>
			{description ? <dd className="ads-description-description">{description}</dd> : null}
		</div>
	);
}
