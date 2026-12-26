import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
	{
		ignores: [
			'lint-regression-*/**',
			'.claude/worktrees/**',
			'**/dist/**',
			'**/node_modules/**',
			'**/.next/**',
			'**/storybook-static/**',
			'apps/admin-demo/out/**',
			'site/**',
			'**/coverage/**',
			'**/playwright-report/**',
		],
	},
	js.configs.recommended,
	{
		...reactHooks.configs.flat.recommended,
		files: ['**/*.{ts,tsx}'],
	},
	{
		// Storybook `render` functions are components; hooks there are the documented pattern.
		files: ['**/*.stories.{ts,tsx}'],
		rules: { 'react-hooks/rules-of-hooks': 'off' },
	},
	{
		// Test harnesses intentionally read refs and mutate fixtures during render setup.
		files: ['**/tests/**', 'e2e/**', 'e2e-pages/**', 'visual-audit/**'],
		rules: {
			'react-hooks/refs': 'off',
			'react-hooks/immutability': 'off',
			'react-hooks/rules-of-hooks': 'off',
		},
	},
	...tseslint.configs.recommended,
	{
		languageOptions: {
			parserOptions: { tsconfigRootDir: import.meta.dirname },
			globals: {
				console: 'readonly',
				URL: 'readonly',
				structuredClone: 'readonly',
				process: 'readonly',
			},
		},
		rules: {
			'@typescript-eslint/consistent-type-imports': 'error',
			'@typescript-eslint/no-explicit-any': 'error',
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: ['@admin-ds/*/src/*', '@admin-ds/*/scripts/*'],
							message: 'Use apenas pontos de entrada públicos declarados por cada pacote.',
						},
					],
				},
			],
		},
	},
);
