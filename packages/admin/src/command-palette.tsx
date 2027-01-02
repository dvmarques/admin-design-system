'use client';

import { AdsDialog, AdsIcon } from '@dvmarques/admin-ds-components';
import {
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
	type KeyboardEvent,
	type ReactNode,
} from 'react';
import { resolveAdsLabels, useAdsProviderState } from './ads-context.js';
import { classNames } from './class-names.js';

export interface AdsCommandPaletteItem {
	/** Identidade estável do item; também é a chave dos recentes. */
	id: string;
	label: string;
	description?: string | undefined;
	icon?: ReactNode;
	/** Termos extras de busca, além de label, descrição e grupo. */
	keywords?: string | readonly string[] | undefined;
	/**
	 * Destino exibido à direita. Sem `onSelect` (do item ou da paleta), selecionar navega pelo
	 * link nativo; com handlers, o consumidor decide a navegação (o pacote não conhece o roteador).
	 */
	href?: string | undefined;
	disabled?: boolean | undefined;
	onSelect?: (() => void) | undefined;
}

export interface AdsCommandPaletteGroup {
	label?: string | undefined;
	items: readonly AdsCommandPaletteItem[];
}

export interface AdsCommandPaletteLabels {
	title: string;
	placeholder: string;
	recent: string;
	actions: string;
	empty: string;
	hint: string;
	results: (count: number) => string;
}

const defaultLabels: AdsCommandPaletteLabels = {
	title: 'Buscar comandos',
	placeholder: 'Buscar rotas e ações…',
	recent: 'Recentes',
	actions: 'Ações',
	empty: 'Nenhum resultado para a busca.',
	hint: '↑↓ navegar · Enter selecionar · Esc fechar',
	results: (count) => (count === 1 ? '1 resultado' : `${count} resultados`),
};

export interface AdsCommandPaletteProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Grupos alimentados pela navegação estruturada do consumidor, na ordem exibida. */
	groups: readonly AdsCommandPaletteGroup[];
	/** Ações extras, exibidas como grupo próprio depois dos grupos de navegação. */
	actions?: readonly AdsCommandPaletteItem[] | undefined;
	/** Chamado em toda seleção, depois do `onSelect` do item. A paleta fecha em seguida. */
	onSelect?: ((item: AdsCommandPaletteItem) => void) | undefined;
	/**
	 * Registra Ctrl+K/Cmd+K para alternar a paleta. Padrão: `false` — nenhum listener global é
	 * instalado sem opt-in. Com a paleta fechada, o atalho é ignorado dentro de campos de edição.
	 */
	shortcut?: boolean | undefined;
	/** Recentes controlados pelo consumidor (ids, mais recente primeiro). Sem a prop, vivem em memória. */
	recentIds?: readonly string[] | undefined;
	onRecentIdsChange?: ((recentIds: string[]) => void) | undefined;
	/** Teto de recentes exibidos e guardados. Padrão: 5. */
	maxRecents?: number | undefined;
	labels?: Partial<AdsCommandPaletteLabels> | undefined;
	className?: string | undefined;
}

/** Configuração da paleta integrada ao shell: abertura e recentes gerenciados, atalho ligado. */
export interface AdsAdminShellCommandPaletteProps extends Omit<
	AdsCommandPaletteProps,
	'open' | 'onOpenChange' | 'shortcut'
> {
	open?: boolean | undefined;
	defaultOpen?: boolean | undefined;
	onOpenChange?: ((open: boolean) => void) | undefined;
	/** Ctrl+K/Cmd+K alterna a paleta. Padrão: `true` quando a prop `commandPalette` é informada. */
	shortcut?: boolean | undefined;
}

interface PaletteSection {
	key: string;
	/** Seção de recentes: só aparece sem texto de busca. */
	recentOnly?: boolean;
	label?: string | undefined;
	items: readonly AdsCommandPaletteItem[];
}

function normalize(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
}

function matches(item: AdsCommandPaletteItem, groupLabel: string | undefined, terms: string[]) {
	if (terms.length === 0) return true;
	const keywords = Array.isArray(item.keywords) ? item.keywords.join(' ') : (item.keywords ?? '');
	const haystack = normalize(
		[item.label, item.description ?? '', item.href ?? '', keywords, groupLabel ?? ''].join(' '),
	);
	return terms.every((term) => haystack.includes(term));
}

function isEditableTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	return (
		target.isContentEditable ||
		target.tagName === 'INPUT' ||
		target.tagName === 'TEXTAREA' ||
		target.tagName === 'SELECT'
	);
}

function useCommandPaletteShortcut(
	enabled: boolean,
	open: boolean,
	onOpenChange: (open: boolean) => void,
) {
	useEffect(() => {
		if (!enabled) return;
		const onKeyDown = (event: globalThis.KeyboardEvent) => {
			if (event.repeat || event.altKey || event.shiftKey) return;
			if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
			if (!open && isEditableTarget(event.target)) return;
			event.preventDefault();
			onOpenChange(!open);
		};
		document.addEventListener('keydown', onKeyDown);
		return () => document.removeEventListener('keydown', onKeyDown);
	}, [enabled, onOpenChange, open]);
}

interface PaletteOptionProps {
	active: boolean;
	anchorRefs: { current: Map<string, HTMLAnchorElement> };
	children: ReactNode;
	hasHandlers: boolean;
	id: string;
	item: AdsCommandPaletteItem;
	onActivate: () => void;
	onSelect: () => void;
	optionKey: string;
	optionRefs: { current: Map<string, HTMLElement> };
}

/** Com `href`, a própria opção é o link: nada de interativo aninhado dentro de `role="option"`. */
function PaletteOption({
	active,
	anchorRefs,
	children,
	hasHandlers,
	id,
	item,
	onActivate,
	onSelect,
	optionKey,
	optionRefs,
}: PaletteOptionProps) {
	const props = {
		'aria-disabled': item.disabled || undefined,
		'aria-selected': active,
		className: classNames(
			'ads-command-palette-item',
			active && 'ads-command-palette-item--active',
			item.disabled && 'ads-command-palette-item--disabled',
		),
		id,
		onClick: (event: { preventDefault: () => void }) => {
			if (item.disabled) return;
			// Com handlers, quem navega é o consumidor; sem, o link nativo segue.
			if (hasHandlers) event.preventDefault();
			onSelect();
		},
		onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault(),
		onMouseEnter: () => {
			if (!item.disabled) onActivate();
		},
		role: 'option' as const,
	};
	if (item.href && !item.disabled) {
		return (
			<a
				{...props}
				href={item.href}
				ref={(element) => {
					if (element) {
						anchorRefs.current.set(optionKey, element);
						optionRefs.current.set(optionKey, element);
					} else {
						anchorRefs.current.delete(optionKey);
						optionRefs.current.delete(optionKey);
					}
				}}
				tabIndex={-1}
			>
				{children}
			</a>
		);
	}
	return (
		<div
			{...props}
			ref={(element) => {
				if (element) optionRefs.current.set(optionKey, element);
				else optionRefs.current.delete(optionKey);
			}}
		>
			{children}
		</div>
	);
}

interface PaletteContentProps {
	sections: readonly PaletteSection[];
	labels: AdsCommandPaletteLabels;
	onSelectItem: (item: AdsCommandPaletteItem, anchor: HTMLAnchorElement | null) => void;
	hasHandlers: (item: AdsCommandPaletteItem) => boolean;
}

/**
 * Conteúdo montado só com a paleta aberta (o diálogo desmonta ao fechar): busca e item ativo
 * nascem limpos a cada abertura, sem efeito de reset.
 */
function PaletteContent({ hasHandlers, labels, onSelectItem, sections }: PaletteContentProps) {
	const [query, setQuery] = useState('');
	const [activeKey, setActiveKey] = useState<string | null>(null);
	const listId = useId();
	const anchorRefs = useRef(new Map<string, HTMLAnchorElement>());
	const optionRefs = useRef(new Map<string, HTMLElement>());

	const terms = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);
	const visibleSections = useMemo(
		() =>
			sections
				.filter((section) => !section.recentOnly || terms.length === 0)
				.map((section) => ({
					...section,
					items: section.items.filter((item) => matches(item, section.label, terms)),
				}))
				.filter((section) => section.items.length > 0),
		[sections, terms],
	);
	const flat = useMemo(
		() =>
			visibleSections.flatMap((section) =>
				section.items.map((item) => ({ key: `${section.key}:${item.id}`, item })),
			),
		[visibleSections],
	);
	const enabled = flat.filter(({ item }) => !item.disabled);
	const active = enabled.find(({ key }) => key === activeKey) ?? enabled[0] ?? null;
	// Codificação injetiva: '-' vira '--' e qualquer outro caractere fora de [a-zA-Z0-9_]
	// vira '-u<hex>-', então ids como 'rota/a' e 'rota-a' nunca colidem no DOM.
	const optionId = (key: string) =>
		`${listId}-option-${key.replace(/[^a-zA-Z0-9_]/g, (char) =>
			char === '-' ? '--' : `-u${char.codePointAt(0)?.toString(16)}-`,
		)}`;

	const activeKeyForScroll = active?.key;
	useEffect(() => {
		if (!activeKeyForScroll) return;
		optionRefs.current.get(activeKeyForScroll)?.scrollIntoView?.({ block: 'nearest' });
	}, [activeKeyForScroll]);

	const move = (delta: number, cycle = true) => {
		if (enabled.length === 0) return;
		const index = active ? enabled.findIndex(({ key }) => key === active.key) : -1;
		const target = cycle
			? (((index + delta) % enabled.length) + enabled.length) % enabled.length
			: Math.min(enabled.length - 1, Math.max(0, index + delta));
		const next = enabled[target];
		if (next) setActiveKey(next.key);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				move(1);
				break;
			case 'ArrowUp':
				event.preventDefault();
				move(-1);
				break;
			case 'Home':
				event.preventDefault();
				if (enabled[0]) setActiveKey(enabled[0].key);
				break;
			case 'End':
				event.preventDefault();
				if (enabled.length > 0) setActiveKey(enabled[enabled.length - 1]?.key ?? null);
				break;
			case 'PageDown':
				event.preventDefault();
				move(10, false);
				break;
			case 'PageUp':
				event.preventDefault();
				move(-10, false);
				break;
			case 'Enter':
				event.preventDefault();
				if (active) onSelectItem(active.item, anchorRefs.current.get(active.key) ?? null);
				break;
			default:
				break;
		}
	};

	return (
		<div className="ads-command-palette">
			<div className="ads-command-palette-search">
				<span aria-hidden="true" className="ads-command-palette-search-icon">
					<AdsIcon name="search" />
				</span>
				<input
					aria-activedescendant={active ? optionId(active.key) : undefined}
					aria-autocomplete="list"
					aria-controls={listId}
					aria-expanded="true"
					aria-label={labels.title}
					autoComplete="off"
					className="ads-command-palette-input"
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={onKeyDown}
					placeholder={labels.placeholder}
					role="combobox"
					type="text"
					value={query}
				/>
			</div>
			<p aria-live="polite" className="ads-command-palette-visually-hidden">
				{labels.results(flat.length)}
			</p>
			{/* A listbox fica montada mesmo vazia: aria-expanded/aria-controls sempre apontam para ela. */}
			<div
				aria-label={labels.title}
				className="ads-command-palette-list"
				id={listId}
				role="listbox"
			>
				{visibleSections.map((section) => {
					const headingId = `${listId}-group-${section.key}`;
					return (
						<div
							aria-labelledby={section.label ? headingId : undefined}
							className="ads-command-palette-group"
							key={section.key}
							role={section.label ? 'group' : undefined}
						>
							{section.label ? (
								<p className="ads-command-palette-group-label" id={headingId}>
									{section.label}
								</p>
							) : null}
							{section.items.map((item) => {
								const key = `${section.key}:${item.id}`;
								const isActive = active?.key === key;
								const content = (
									<>
										{item.icon ? (
											<span aria-hidden="true" className="ads-command-palette-item-icon">
												{item.icon}
											</span>
										) : null}
										<span className="ads-command-palette-item-text">
											<span className="ads-command-palette-item-label">{item.label}</span>
											{item.description ? (
												<span className="ads-command-palette-item-description">
													{item.description}
												</span>
											) : null}
										</span>
										{item.href ? (
											<span className="ads-command-palette-item-href">{item.href}</span>
										) : null}
									</>
								);
								return (
									<PaletteOption
										active={isActive}
										anchorRefs={anchorRefs}
										hasHandlers={hasHandlers(item)}
										id={optionId(key)}
										item={item}
										key={key}
										onActivate={() => setActiveKey(key)}
										onSelect={() => onSelectItem(item, null)}
										optionKey={key}
										optionRefs={optionRefs}
									>
										{content}
									</PaletteOption>
								);
							})}
						</div>
					);
				})}
			</div>
			{flat.length === 0 ? <p className="ads-command-palette-empty">{labels.empty}</p> : null}
			<p aria-hidden="true" className="ads-command-palette-hint">
				{labels.hint}
			</p>
		</div>
	);
}

/**
 * Paleta de comandos (Ctrl+K) sobre `AdsDialog`: busca de rotas/ações alimentada pela navegação
 * estruturada do consumidor, recentes em memória e teclado no padrão combobox/listbox. Abertura
 * controlada; o atalho só é registrado com `shortcut` (no shell, passar `commandPalette` é o
 * opt-in). Sem persistência automática de recentes.
 */
export function AdsCommandPalette({
	actions,
	className,
	groups,
	labels: labelsProp,
	maxRecents = 5,
	onOpenChange,
	onRecentIdsChange,
	onSelect,
	open,
	recentIds: recentIdsProp,
	shortcut = false,
}: AdsCommandPaletteProps) {
	const adsContext = useAdsProviderState();
	const labels = resolveAdsLabels(defaultLabels, adsContext?.labels.commandPalette, labelsProp);
	const [internalRecentIds, setInternalRecentIds] = useState<string[]>([]);
	const recentIds = recentIdsProp ?? internalRecentIds;
	const recentLimit = Math.max(0, Math.floor(maxRecents) || 0);

	useCommandPaletteShortcut(shortcut, open, onOpenChange);

	// Normaliza a lista inteira antes do teto: duplicatas, ausentes e desabilitados
	// (mesmo vindos de recentIds controlados) não ocupam vaga nem geram opções repetidas.
	// A mesma normalização vale para a lista emitida na seleção: aplicar o callback
	// nunca derruba recentes válidos que a UI estava exibindo.
	const itemsById = useMemo(() => {
		const byId = new Map<string, AdsCommandPaletteItem>();
		for (const group of groups) for (const item of group.items) byId.set(item.id, item);
		for (const item of actions ?? []) byId.set(item.id, item);
		return byId;
	}, [actions, groups]);
	const validRecentIds = useMemo(
		() =>
			[...new Set(recentIds)].filter((id) => {
				const item = itemsById.get(id);
				return item != null && !item.disabled;
			}),
		[itemsById, recentIds],
	);

	const sections = useMemo<PaletteSection[]>(() => {
		const recentItems = validRecentIds
			.map((id) => itemsById.get(id))
			.filter((item): item is AdsCommandPaletteItem => item != null)
			.slice(0, recentLimit);
		return [
			...(recentItems.length > 0
				? [{ key: 'recent', label: labels.recent, items: recentItems, recentOnly: true }]
				: []),
			...groups.map((group, index) => ({
				key: `group-${index}`,
				label: group.label,
				items: group.items,
			})),
			...(actions && actions.length > 0
				? [{ key: 'actions', label: labels.actions, items: actions }]
				: []),
		];
	}, [actions, groups, itemsById, labels.actions, labels.recent, recentLimit, validRecentIds]);

	const hasHandlers = (item: AdsCommandPaletteItem) => Boolean(item.onSelect ?? onSelect);

	const selectItem = (item: AdsCommandPaletteItem, anchor: HTMLAnchorElement | null) => {
		if (item.disabled) return;
		// Enter num item só com href: caminho único pelo clique nativo do link, cujo onClick
		// volta para cá sem âncora e seleciona uma vez só (callbacks e navegação).
		if (anchor && !hasHandlers(item)) {
			anchor.click();
			return;
		}
		const nextRecentIds = [item.id, ...validRecentIds.filter((id) => id !== item.id)].slice(
			0,
			recentLimit,
		);
		if (recentIdsProp === undefined) setInternalRecentIds(nextRecentIds);
		onRecentIdsChange?.(nextRecentIds);
		item.onSelect?.();
		onSelect?.(item);
		onOpenChange(false);
	};

	return (
		<AdsDialog
			aria-label={labels.title}
			className={classNames('ads-command-palette-dialog', className)}
			onOpenChange={onOpenChange}
			open={open}
			showCloseButton={false}
		>
			<PaletteContent
				hasHandlers={hasHandlers}
				labels={labels}
				onSelectItem={selectItem}
				sections={sections}
			/>
		</AdsDialog>
	);
}

/** Interno: paleta gerenciada pelo shell quando `commandPalette` é informado. */
export function AdsAdminShellCommandPalette({
	defaultOpen = false,
	onOpenChange,
	open: openProp,
	shortcut = true,
	...props
}: AdsAdminShellCommandPaletteProps) {
	const [internalOpen, setInternalOpen] = useState(defaultOpen);
	const open = openProp ?? internalOpen;
	const handleOpenChange = (next: boolean) => {
		if (openProp === undefined) setInternalOpen(next);
		onOpenChange?.(next);
	};
	return (
		<AdsCommandPalette {...props} onOpenChange={handleOpenChange} open={open} shortcut={shortcut} />
	);
}
