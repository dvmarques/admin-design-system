## 1. Fundação em components

- [x] 1.1 Implementar `AdsProvider`, `useAdsContext`, `AdsContext` e os tipos públicos (`AdsProviderProps`, `AdsLabels`, `AdsDensity`, `AdsContextValue`, `AdsContextState`), com herança entre providers aninhados e mescla de labels por chave ignorando `undefined`.
- [x] 1.2 Migrar `AdsDatePicker`, `AdsPagination`, `AdsThemeControl` e `AdsTimePicker` (labels), `AdsDatePicker` (locale) e `AdsTable`/`AdsPagination` (density), preservando defaults e a herança por `data-density` sem provider.

## 2. Migração no admin

- [x] 2.1 Aumentar `AdsLabels` com as chaves do admin e exportar `AdsAdminLabels`.
- [x] 2.2 Migrar `AdsAccountMenu`, `AdsBulkActionBar`, `AdsFilterBar`, `AdsNotificationCenter`, `AdsOrganizationSwitcher`, `AdsSmartTable` e `AdsStepForm` (labels), `AdsFilterBar`/`AdsNotificationCenter` (locale) e `AdsSmartTable` (density), com prop local vencendo por chave.

## 3. Demonstração, documentação e testes

- [x] 3.1 Adicionar testes do provider/hook (defaults sem provider, override parcial, aninhado, prop local vencendo) e ao menos um teste via provider por componente migrado, mantendo a cobertura acima dos pisos.
- [x] 3.2 Adicionar story e entrada no catálogo do demo com snippets regenerados, matrizes do catálogo e de auditoria visual (inspeção humana pendente), documentação em `docs/integration.md`, snapshot de API e nota de changelog.

## 4. Validação

- [x] 4.1 Formatar os arquivos alterados e confirmar `npm run format`.
- [x] 4.2 Executar lint, typecheck, testes unitários, cobertura (pisos), build, `verify:distribution`, `check:deadcode` e `test:ci`; recalibrar budgets só pela regra do repo se a medição exigir. E2E fica para a CI.
- [x] 4.3 Executar `openspec validate --all --strict` com a versão 2.2.0 fixada.
- [x] 4.4 Revisão técnica da PR: stories do provider compilando com `children` obrigatório (`args: { children: null }` no meta, render functions mantidas); fronteira cliente mínima da tabela (só `AdsTable` em `data-table-root.tsx`, partes apresentacionais sem diretiva, `verify-package` e smoke RSC conferindo); fixture de tipos do aumento de `AdsLabels` pelas entradas públicas e declarações emitidas, no `typecheck` do admin, com prova por mutação temporária.
- [x] 4.5 Segunda revisão da PR: tradução parcial da paginação sem `label-content-name-mismatch` — exemplos do catálogo/Storybook alinhando texto visível e nome acessível por nível (incl. provider aninhado `Forward`) e `AdsPagination` derivando o nome do texto efetivo quando um nível muda só `previousText`/`nextText`, preservando nomes explícitos válidos, padrões pt-BR, modo de setas e `renderPageLink`.
