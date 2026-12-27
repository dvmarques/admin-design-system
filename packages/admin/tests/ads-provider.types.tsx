import { AdsProvider, useAdsContext, type AdsLabels } from '@dvmarques/admin-ds-components';
import { AdsBulkActionBar, type AdsAdminLabels } from '@dvmarques/admin-ds-admin';
import type { ReactElement } from 'react';

/**
 * Contrato de tipos do aumento de `AdsLabels` (issue #465), consumindo só as entradas públicas
 * dos pacotes — nenhum import de `src`. As declarações resolvidas são as emitidas no build
 * (`dist/*.d.ts`), como as de um consumidor externo; por isso o `typecheck` do pacote roda
 * depois do build (ordem da CI). Este arquivo é typechecked por `tsconfig.type-tests.json`,
 * integrado ao script `typecheck` do admin (padrão da #473): se o aumento de módulo sumir ou
 * quebrar nas declarações emitidas, o gate falha. O caso só-`components` (sem importar o
 * admin, as chaves administrativas devem ser rejeitadas) vive em programa separado,
 * `ads-provider-components-only.types.tsx`, porque o aumento é global ao programa.
 */

// As sete chaves do admin, como overrides parciais (uma ou poucas chaves por grupo),
// misturadas com labels de `components` no mesmo objeto.
export const mixedLabels: AdsLabels = {
	accountMenu: { trigger: 'Account menu' },
	bulkActionBar: { clear: 'Clear selection', selected: (count: number) => `${count} selected` },
	datePicker: { openCalendar: 'Open calendar' },
	filterBar: { clearAll: 'Clear filters' },
	notificationCenter: {
		title: 'Notifications',
		triggerWithCount: (count: number) => `Notifications, ${count} unread`,
	},
	organizationSwitcher: { trigger: 'Current organization' },
	pagination: { nextText: 'Next', page: (page: number) => `Page ${page}` },
	smartTable: {
		emptyTitle: 'No records found',
		pageSummary: (first: number, last: number, total: number) =>
			`Showing ${first}-${last} of ${total}`,
		selectRow: (rowLabel: string) => `Select ${rowLabel}`,
		selectedCount: (count: number, onPage: number) => `${count} selected, ${onPage} on page`,
		sortedBy: (column: string, direction: 'asc' | 'desc') => `${column} ${direction}`,
	},
	stepForm: { next: 'Continue', stepsLabel: 'Steps' },
	themeControl: { group: 'Theme', system: 'System' },
	timePicker: { hour: 'Hour' },
};

// `AdsAdminLabels` expõe só as chaves administrativas, também parciais.
export const adminLabels: AdsAdminLabels = {
	accountMenu: { panel: 'Account' },
	bulkActionBar: { region: 'Bulk actions' },
	filterBar: { toggle: 'Filters' },
	notificationCenter: { empty: 'Nothing here.' },
	organizationSwitcher: { search: 'Search organization' },
	smartTable: { loading: 'Loading' },
	stepForm: { back: 'Back' },
};

// Grupo inteiro `undefined` é aceito e não sobrescreve nível anterior.
export const groupUndefined: AdsLabels = { smartTable: undefined };

// Callbacks com assinatura exata, extraídos da interface aumentada.
type BulkSelected = NonNullable<AdsLabels['bulkActionBar']>['selected'];
export const bulkSelected: BulkSelected = (count: number) => `${count} selected`;
type TriggerWithCount = NonNullable<AdsLabels['notificationCenter']>['triggerWithCount'];
export const triggerWithCount: TriggerWithCount = (count: number) => `${count} unread`;
type SmartSelectedCount = NonNullable<AdsLabels['smartTable']>['selectedCount'];
export const smartSelectedCount: SmartSelectedCount = (count: number, onPage: number) =>
	`${count}/${onPage}`;
type PaginationPage = NonNullable<AdsLabels['pagination']>['page'];
export const paginationPage: PaginationPage = (page: number) => `Page ${page}`;

// O aumento também vale para o que `useAdsContext` devolve.
export function readProviderLabels(): string | undefined {
	const { labels } = useAdsContext();
	return labels.bulkActionBar?.selected?.(2) ?? labels.smartTable?.emptyTitle;
}

// Uso real no provider, com labels dos dois pacotes.
export const providerElement: ReactElement = (
	<AdsProvider density="compact" labels={mixedLabels} locale="en-US">
		<AdsBulkActionBar selectedCount={2} />
	</AdsProvider>
);

// --- Casos negativos: cada @ts-expect-error precisa continuar sendo erro. ---

// @ts-expect-error grupo de labels inexistente
export const unknownGroup: AdsLabels = { contaMenu: { trigger: 'Account' } };

// @ts-expect-error chave inexistente dentro de um grupo do admin
export const unknownAdminKey: AdsLabels = { bulkActionBar: { selectedCount: '2 selected' } };

// @ts-expect-error chave inexistente dentro de um grupo de components
export const unknownComponentsKey: AdsLabels = { pagination: { nextLabel: 'Next' } };

// @ts-expect-error `selected` é callback (count: number) => string, não texto
export const selectedAsText: AdsLabels = { bulkActionBar: { selected: '2 selected' } };

export const selectedWrongParam: AdsLabels = {
	bulkActionBar: {
		// @ts-expect-error `selected` recebe number, não string
		selected: (count: string) => count,
	},
};

export const triggerWithCountWrongParam: AdsLabels = {
	notificationCenter: {
		// @ts-expect-error `triggerWithCount` recebe number, não string
		triggerWithCount: (count: string) => count,
	},
};

export const smartSelectedWrongParam: AdsLabels = {
	smartTable: {
		// @ts-expect-error `selectedCount` recebe (count: number, onPage: number)
		selectedCount: (count: string, onPage: number) => `${count}/${onPage}`,
	},
};

// @ts-expect-error `page` da paginação recebe number, não string
export const paginationPageWrongParam: AdsLabels = { pagination: { page: (page: string) => page } };

// @ts-expect-error texto de label não aceita number
export const labelAsNumber: AdsLabels = { stepForm: { next: 42 } };

export const providerUnknownGroup: ReactElement = (
	// @ts-expect-error grupo inexistente também é rejeitado direto no JSX do provider
	<AdsProvider labels={{ desconhecido: {} }}>x</AdsProvider>
);
