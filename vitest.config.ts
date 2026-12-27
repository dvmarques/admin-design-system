import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'jsdom',
		globals: true,
		// Preserva o comportamento do Vitest 4; no Vitest 5 o default é true.
		clearMocks: false,
		setupFiles: ['./vitest.setup.ts'],
		include: ['{packages,apps}/**/*.test.{ts,tsx}'],
		coverage: {
			provider: 'v8',
			reporter: ['text-summary', 'json-summary', 'lcov'],
			reportsDirectory: 'coverage/vitest',
			include: ['packages/*/src/**/*.{ts,tsx}'],
			exclude: ['**/*.d.ts', '**/*.stories.tsx'],
			// Piso de cobertura com catraca (issue #453): medido em 26/12/2026
			// com `npm run test:coverage` na develop d028e4a; pisos ~0,3 p.p.
			// abaixo do medido, só para ruído de arredondamento. O piso só
			// sobe: ao melhorar a cobertura, suba o piso na mesma PR.
			// Medido: global linhas 96,94 / statements 93,99 / funções 94,74 /
			// branches 90,49; admin 96,31/92,97/95,41/90,54; components
			// 97,13/94,29/94,27/90,30; highlighted-code 100/99,35/100/95,28.
			// tokens tem 2 linhas-fonte geradas sem cobertura (0%) e fica fora
			// do piso por pacote; o global continua valendo.
			thresholds: {
				lines: 96.7,
				statements: 93.7,
				functions: 94.4,
				branches: 90.2,
				'packages/admin/src/**': {
					lines: 96.0,
					statements: 92.6,
					functions: 95.1,
					branches: 90.2,
				},
				'packages/components/src/**': {
					lines: 96.8,
					statements: 93.9,
					functions: 93.9,
					branches: 90.0,
				},
				'packages/highlighted-code/src/**': {
					lines: 99.7,
					statements: 99.0,
					functions: 99.7,
					branches: 94.9,
				},
			},
		},
	},
});
