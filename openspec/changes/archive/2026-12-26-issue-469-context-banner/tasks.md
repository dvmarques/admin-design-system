## 1. Componentes

- [x] 1.1 Implementar `AdsContextBanner` e `AdsPermissionNotice` sobre `AdsAlert`, com exports públicos e tipos.
- [x] 1.2 Documentar em `docs/integration.md`, changelog e snapshot de API.

## 2. Demonstração e testes

- [x] 2.1 Adicionar testes unitários (variantes, role, foco, fechamento, permissão, axe nos dois temas).
- [x] 2.2 Adicionar story e entradas no catálogo do demo com snippets regenerados.

## 3. Validação

- [x] 3.1 Formatar os arquivos alterados e confirmar `npm run format`.
- [x] 3.2 Executar lint, typecheck, testes unitários, cobertura (pisos), build, `verify:distribution`, `check:deadcode` e `test:ci`; recalibrar budgets só pela regra do repo se a medição exigir. E2E fica para a CI.
- [x] 3.3 Executar `openspec validate --all --strict` com a versão 2.2.0 fixada.
