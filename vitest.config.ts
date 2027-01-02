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
			// Piso de cobertura com catraca (issue #453): medido em 01/01/2027
			// com `npm run test:coverage` nesta change (#462, base develop
			// 9a8470b); pisos ~0,3 p.p. abaixo do medido, só para ruído de
			// arredondamento. O piso só sobe: ao melhorar a cobertura, suba o
			// piso na mesma PR.
			// Medido: global linhas 97,19 / statements 94,55 / funções 95,41 /
			// branches 90,58; admin 96,53/93,25/95,44/90,69; components
			// 97,38/94,95/95,34/90,41; highlighted-code 100/99,35/100/95,28.
			// tokens tem 2 linhas-fonte geradas sem cobertura (0%) e fica fora
			// do piso por pacote; o global continua valendo.
			thresholds: {
				lines: 96.9,
				statements: 94.2,
				functions: 95.1,
				branches: 90.5,
				'packages/admin/src/**': {
					lines: 96.2,
					statements: 92.9,
					functions: 95.1,
					branches: 90.4,
				},
				'packages/components/src/**': {
					lines: 97.1,
					statements: 94.6,
					functions: 95.0,
					branches: 90.4,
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
