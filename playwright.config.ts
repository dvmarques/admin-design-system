import { defineConfig, devices } from '@playwright/test';
import { checkE2eBuild } from './scripts/e2e-build-stamp.mjs';

// Por padrão o E2E serve o build de produção (`next start`), bem mais rápido que
// `next dev`. Execute `npm run build` antes; use E2E_DEV=1 para o servidor de dev.
const useDevServer = process.env.E2E_DEV === '1';

// Um build desatualizado daria verde falso; os workers recarregam este arquivo, então só o
// processo principal verifica.
if (!useDevServer && !process.env.TEST_WORKER_INDEX) {
	const problem = checkE2eBuild(__dirname);
	if (problem) throw new Error(problem);
}

export default defineConfig({
	testDir: './e2e',
	retries: process.env.CI ? 2 : 0,
	webServer: {
		command: `npm run ${useDevServer ? 'dev' : 'start'} --workspace @admin-ds/admin-demo`,
		url: 'http://127.0.0.1:3000',
		reuseExistingServer: !process.env.CI,
	},
	use: {
		baseURL: 'http://127.0.0.1:3000',
		trace: 'on-first-retry',
	},
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		// Firefox e WebKit executam smoke, foco do dropdown, tema, select com placeholder, matriz de reset nativo, revisão de etapas e o provider de toasts (teclado/F6, roda, foco, timer e anúncio; o toque via CDP é exclusivo do Chromium): sem snapshots (baselines do Chromium/Linux).
		{
			name: 'firefox',
			testMatch:
				/(smoke|dropdown-focus|theme-control|select-placeholder|native-form-reset|step-form-revision|admin-shell-scrollbar|toast-provider)\.spec\.ts$/,
			use: { ...devices['Desktop Firefox'] },
		},
		{
			name: 'webkit',
			testMatch:
				/(smoke|dropdown-focus|theme-control|select-placeholder|native-form-reset|step-form-revision|admin-shell-scrollbar|toast-provider)\.spec\.ts$/,
			use: { ...devices['Desktop Safari'] },
		},
	],
});
