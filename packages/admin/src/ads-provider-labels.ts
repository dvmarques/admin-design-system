import type { AdsLabels } from '@dvmarques/admin-ds-components';
import type { AdsAccountMenuLabels } from './account-menu.js';
import type { AdsBulkActionBarLabels } from './bulk-action-bar.js';
import type { AdsCommandPaletteLabels } from './command-palette.js';
import type { AdsFilterBarLabels } from './filter-bar.js';
import type { AdsNotificationCenterLabels } from './notification-center.js';
import type { AdsOrganizationSwitcherLabels } from './organization-switcher.js';
import type { AdsSmartTableLabels } from './smart-table.js';
import type { AdsStepFormLabels } from './step-form.js';

declare module '@dvmarques/admin-ds-components' {
	interface AdsLabels {
		accountMenu?: Partial<AdsAccountMenuLabels> | undefined;
		bulkActionBar?: Partial<AdsBulkActionBarLabels> | undefined;
		commandPalette?: Partial<AdsCommandPaletteLabels> | undefined;
		filterBar?: AdsFilterBarLabels | undefined;
		notificationCenter?: Partial<AdsNotificationCenterLabels> | undefined;
		organizationSwitcher?: Partial<AdsOrganizationSwitcherLabels> | undefined;
		smartTable?: Partial<AdsSmartTableLabels> | undefined;
		stepForm?: Partial<AdsStepFormLabels> | undefined;
	}
}

/**
 * Chaves de `AdsLabels` dos componentes administrativos, como override parcial sobre os padrões
 * pt-BR de cada um. Importar `@dvmarques/admin-ds-admin` carrega estas chaves na interface
 * `AdsLabels` de `@dvmarques/admin-ds-components`, para uso no `AdsProvider`.
 */
export type AdsAdminLabels = Pick<
	AdsLabels,
	| 'accountMenu'
	| 'bulkActionBar'
	| 'commandPalette'
	| 'filterBar'
	| 'notificationCenter'
	| 'organizationSwitcher'
	| 'smartTable'
	| 'stepForm'
>;
