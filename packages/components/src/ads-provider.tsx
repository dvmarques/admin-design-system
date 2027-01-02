'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { AdsDatePickerLabels } from './date-picker.js';
import type { AdsToastLabels } from './overlay-toast.js';
import type { AdsPaginationLabels } from './pagination.js';
import type { AdsThemeControlLabels } from './theme-control.js';
import type { AdsTimePickerLabels } from './time-picker.js';

/** Densidade visual padrão de tabelas e paginação. */
export type AdsDensity = 'comfortable' | 'compact';

/**
 * Textos de interface por componente, como override parcial sobre os padrões pt-BR de cada um.
 * Só as chaves informadas mudam; as demais mantêm o padrão. O pacote administrativo do design
 * system acrescenta as chaves dos seus componentes (`accountMenu`, `bulkActionBar`, `commandPalette`, `filterBar`,
 * `notificationCenter`, `organizationSwitcher`, `smartTable` e `stepForm`) a esta interface:
 * importar esse pacote carrega a tipagem delas.
 */
export interface AdsLabels {
	datePicker?: AdsDatePickerLabels | undefined;
	pagination?: Partial<AdsPaginationLabels> | undefined;
	themeControl?: AdsThemeControlLabels | undefined;
	timePicker?: AdsTimePickerLabels | undefined;
	toast?: AdsToastLabels | undefined;
}

export interface AdsProviderProps {
	children: ReactNode;
	/**
	 * Tag BCP 47 usada pelos componentes com formatação por locale (datas e números).
	 * Padrão: `pt-BR`, como os defaults atuais dos componentes.
	 */
	locale?: string | undefined;
	/** Override parcial dos textos de interface, por componente e por chave. */
	labels?: AdsLabels | undefined;
	/** Densidade padrão de tabelas e paginação. Padrão: `comfortable`. */
	density?: AdsDensity | undefined;
}

/**
 * Estado bruto do contexto: apenas o que algum `AdsProvider` ancestral definiu. `locale` e
 * `density` ausentes significam "nenhum provider definiu", o que preserva padrões próprios de
 * componentes (por exemplo o locale do runtime nas notificações e a herança de densidade por
 * `data-density` em ancestral). Prefira `useAdsContext`, que resolve os padrões.
 */
export interface AdsContextState {
	locale?: string | undefined;
	density?: AdsDensity | undefined;
	labels: AdsLabels;
}

/** Valores efetivos do contexto, com os padrões resolvidos. */
export interface AdsContextValue {
	/** Locale efetivo: o do provider mais interno que o define, ou `pt-BR`. */
	locale: string;
	/** Densidade efetiva: a do provider mais interno que a define, ou `comfortable`. */
	density: AdsDensity;
	/** Overrides de labels acumulados dos providers ancestrais, mesclados por chave. */
	labels: AdsLabels;
}

/**
 * Contexto bruto do `AdsProvider` (`null` sem provider). Exportado para composição avançada e
 * para os pacotes do design system; aplicações devem preferir `useAdsContext`.
 */
export const AdsContext = createContext<AdsContextState | null>(null);

type LabelOverrides = Record<string, unknown>;

/** Mescla overrides de labels por chave; `undefined` nunca sobrescreve um nível anterior. */
export function mergeAdsLabels<T extends object>(
	defaults: T,
	...overrides: readonly (NoInfer<Partial<T>> | undefined)[]
): T {
	const merged: LabelOverrides = { ...(defaults as LabelOverrides) };
	for (const override of overrides) {
		if (!override) continue;
		for (const [key, value] of Object.entries(override as LabelOverrides)) {
			if (value !== undefined) merged[key] = value;
		}
	}
	return merged as T;
}

/** Interno: nome herdado válido (contém o texto) é preservado; senão, deriva do texto. */
export function deriveAdsPaginationAccessibleName(
	text: string,
	inheritedName: string | undefined,
): string | undefined {
	if (!text.trim()) return inheritedName;
	const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
	return inheritedName && normalize(inheritedName).includes(normalize(text)) ? inheritedName : text;
}

function mergeLabelGroups(parent: AdsLabels, own: AdsLabels | undefined): AdsLabels {
	if (!own) return parent;
	const merged: Record<string, LabelOverrides> = { ...(parent as Record<string, LabelOverrides>) };
	for (const [group, labels] of Object.entries(own as Record<string, LabelOverrides | undefined>)) {
		if (!labels) continue;
		merged[group] = mergeAdsLabels(merged[group] ?? {}, labels);
	}
	// Paginação: mudar o texto sem o nome no mesmo nível deriva o nome já na mescla,
	// preservando a proveniência por nível; nome explícito no mesmo nível é mantido.
	if (own.pagination) {
		const pagination = { ...(merged.pagination ?? {}) } as Record<string, string | undefined>;
		for (const [textKey, nameKey] of [
			['previousText', 'previous'],
			['nextText', 'next'],
		] as const) {
			const text = own.pagination[textKey];
			if (text === undefined || own.pagination[nameKey] !== undefined) continue;
			const name = deriveAdsPaginationAccessibleName(text, parent.pagination?.[nameKey]);
			if (name === undefined) delete pagination[nameKey];
			else pagination[nameKey] = name;
		}
		merged.pagination = pagination;
	}
	return merged as AdsLabels;
}

/**
 * Fundação de locale, labels e density do design system. Sem provider, cada componente usa seus
 * padrões atuais (pt-BR); com provider, os valores valem para a subárvore e a prop local de cada
 * componente continua vencendo por chave. Providers aninhados herdam do externo e sobrescrevem
 * parcialmente. Não renderiza DOM próprio.
 */
export function AdsProvider({ children, density, labels, locale }: AdsProviderProps) {
	const parent = useContext(AdsContext);
	const value = useMemo<AdsContextState>(
		() => ({
			locale: locale ?? parent?.locale,
			density: density ?? parent?.density,
			labels: mergeLabelGroups(parent?.labels ?? {}, labels),
		}),
		[density, labels, locale, parent],
	);
	return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
}

/** Interno: estado bruto do contexto, para componentes com padrão próprio quando nada é definido. */
export function useAdsContextState(): AdsContextState | null {
	return useContext(AdsContext);
}

/**
 * Lê locale, density e labels efetivos do `AdsProvider` ancestral mais próximo. Sem provider,
 * retorna os padrões (`pt-BR`, `comfortable`, sem overrides), sem erro.
 */
export function useAdsContext(): AdsContextValue {
	const state = useContext(AdsContext);
	return {
		locale: state?.locale ?? 'pt-BR',
		density: state?.density ?? 'comfortable',
		labels: state?.labels ?? {},
	};
}
