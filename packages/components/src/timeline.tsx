import type { HTMLAttributes, ReactNode } from 'react';
import type { AdsDensity } from './ads-provider.js';
import { AdsAvatar } from './avatar.js';
import type { AdsBadgeVariant } from './badge.js';
import { classNames } from './class-names.js';

export interface AdsTimelineProps extends HTMLAttributes<HTMLOListElement> {
	/**
	 * Densidade dos eventos. Só define `data-density`; sem a prop, vale a herdada de um
	 * ancestral com `data-density` ou a confortável (padrão).
	 */
	density?: AdsDensity | undefined;
}

/**
 * Atividade/auditoria de um registro como lista ordenada de eventos.
 * Componha com `AdsTimelineItem`, do mais recente para o mais antigo (ou na ordem que
 * fizer sentido para o consumidor). Dê um nome acessível com `aria-label` ou
 * `aria-labelledby`. Server Component: sem estado nem listener.
 */
export function AdsTimeline({ children, className, density, ...props }: AdsTimelineProps) {
	return (
		<ol {...props} className={classNames('ads-timeline', className)} data-density={density}>
			{children}
		</ol>
	);
}

export interface AdsTimelineActor {
	/** Nome de quem fez a ação; exibido junto ao título e usado no avatar. */
	name: string;
	/** Iniciais do avatar. Padrão: iniciais derivadas do nome. */
	fallback?: string | undefined;
	/** Foto do ator; ausente ou com erro, o avatar mostra as iniciais. */
	src?: string | undefined;
}

export interface AdsTimelineItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
	/** O que aconteceu, por exemplo "Status alterado para Aprovado". */
	title: ReactNode;
	/** Detalhe do evento, por exemplo o motivo ou o valor anterior. */
	children?: ReactNode | undefined;
	/**
	 * Carimbo legível, por exemplo "02/01/2027 às 09:41". Formatação é do consumidor.
	 * Com `dateTime`, vira `time` semântico; sem `dateTime`, é texto comum — um
	 * carimbo localizado nunca vira valor de máquina inválido.
	 */
	timestamp?: ReactNode | undefined;
	/**
	 * Valor de máquina do carimbo (`dateTime` do `time`), por exemplo ISO 8601.
	 * Informe junto de `timestamp` localizado para o carimbo ser semântico.
	 */
	dateTime?: string | undefined;
	/** Quem fez a ação; o marcador vira o avatar e o nome aparece no título. */
	actor?: AdsTimelineActor | undefined;
	/** Ícone do marcador quando não há ator. */
	icon?: ReactNode | undefined;
	/** Tom do ponto do marcador (sem ator nem ícone). Padrão: `neutral`. */
	tone?: AdsBadgeVariant | undefined;
	/** Badge do evento, por exemplo o novo status. */
	badge?: ReactNode | undefined;
	/** Ação(ões) do evento, por exemplo ver o diff. */
	actions?: ReactNode | undefined;
}

function initials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return '?';
	const first = parts[0]?.charAt(0) ?? '';
	const last = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? '') : '';
	return `${first}${last}`.toUpperCase();
}

/** Um evento de `AdsTimeline`. O marcador é decorativo para leitores de tela. */
export function AdsTimelineItem({
	actions,
	actor,
	badge,
	children,
	className,
	dateTime,
	icon,
	timestamp,
	title,
	tone = 'neutral',
	...props
}: AdsTimelineItemProps) {
	return (
		<li {...props} className={classNames('ads-timeline-item', className)}>
			<span aria-hidden="true" className="ads-timeline-marker" data-tone={tone}>
				{actor ? (
					<AdsAvatar
						alt=""
						fallback={actor.fallback ?? initials(actor.name)}
						size="sm"
						src={actor.src}
					/>
				) : icon ? (
					<span className="ads-timeline-icon">{icon}</span>
				) : (
					<span className="ads-timeline-dot" />
				)}
			</span>
			<div className="ads-timeline-content">
				<div className="ads-timeline-heading">
					<span className="ads-timeline-title">
						{actor ? <span className="ads-timeline-actor">{actor.name} </span> : null}
						{title}
					</span>
					{badge}
					{timestamp ? (
						dateTime ? (
							<time className="ads-timeline-timestamp" dateTime={dateTime}>
								{timestamp}
							</time>
						) : (
							<span className="ads-timeline-timestamp">{timestamp}</span>
						)
					) : null}
				</div>
				{children ? <div className="ads-timeline-description">{children}</div> : null}
				{actions ? <div className="ads-timeline-actions">{actions}</div> : null}
			</div>
		</li>
	);
}
