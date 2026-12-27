import { AdsProvider, type AdsLabels } from '@dvmarques/admin-ds-components';
import type { ReactElement } from 'react';

/**
 * Programa separado do contrato de tipos (issue #465): importando só
 * `@dvmarques/admin-ds-components`, sem o pacote admin, as chaves administrativas de
 * `AdsLabels` NÃO existem — o aumento de módulo só é carregado ao importar
 * `@dvmarques/admin-ds-admin` (caso positivo em `ads-provider.types.tsx`). Precisa ser um
 * programa TypeScript próprio (`tsconfig.type-tests-components-only.json`), porque o aumento
 * vale para o programa inteiro. Declarações resolvidas: as emitidas no build (`dist/*.d.ts`).
 */

// Labels de components funcionam sem o admin.
export const componentsLabels: AdsLabels = {
	datePicker: { openCalendar: 'Open calendar' },
	pagination: { nextText: 'Next', page: (page: number) => `Page ${page}` },
	themeControl: { group: 'Theme' },
	timePicker: { hour: 'Hour' },
};

export const providerElement: ReactElement = (
	<AdsProvider labels={componentsLabels} locale="en-US">
		<span>Conteúdo</span>
	</AdsProvider>
);

// @ts-expect-error chave do admin sem importar o pacote admin
export const adminKeyWithoutAdmin: AdsLabels = { smartTable: { emptyTitle: 'No records' } };

export const bulkKeyWithoutAdmin: AdsLabels = {
	// @ts-expect-error chave do admin sem importar o pacote admin
	bulkActionBar: { selected: (count: number) => `${count}` },
};

// @ts-expect-error a chave administrativa não existe na interface sem o aumento
export type SmartTableLabels = AdsLabels['smartTable'];
