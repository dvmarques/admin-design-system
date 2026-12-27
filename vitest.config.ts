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
			// Piso de cobertura com catraca (issue #453): medido em 27/12/2026
			// com `npm run test:coverage` nesta change (#465, base develop
			// 56ca3e4); pisos ~0,3 p.p. abaixo do medido, só para ruído de
			// arredondamento. O piso só sobe: ao melhorar a cobertura, suba o
			// piso na mesma PR.
			// Medido: global linhas 96,98 / statements 94,17 / funções 94,86 /
			// branches 90,74; admin 96,47/93,15/95,44/90,69; components
			// 97,12/94,49/94,45/90,61; highlighted-code 100/99,35/100/95,28.
			// tokens tem 2 linhas-fonte geradas sem cobertura (0%) e fica fora
			// do piso por pacote; o global continua valendo.
			thresholds: {
				lines: 96.7,
				statements: 93.9,
				functions: 94.6,
				branches: 90.4,
				'packages/admin/src/**': {
					lines: 96.2,
					statements: 92.9,
					functions: 95.1,
					branches: 90.4,
				},
				'packages/components/src/**': {
					lines: 96.8,
					statements: 94.2,
					functions: 94.2,
					branches: 90.3,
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
