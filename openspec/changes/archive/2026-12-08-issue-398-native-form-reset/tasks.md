## 1. Auditoria

- [x] 1.1 Inventariar controles e registrar hipóteses estáticas por família em `audit.md`.
- [x] 1.2 Reproduzir as hipóteses em navegador React 19 e registrar evidências por controle.

## 2. Implementação por família

- [x] 2.1 Implementar reset em OTP, PasswordInput, MultiSelect e FileUpload com helper interno; cobertura inicial e exemplos OTP.
- [x] 2.2 Estender reset a MaskedInput, Select com placeholder, Combobox, Autocomplete, DatePicker e TimePicker com regressões unitárias.
- [x] 2.3 Corrigir divergências em OTP, PasswordInput e MaskedInput; testar cancelamento, defaults, controle e associação externa.
- [x] 2.4 Corrigir divergências em MultiSelect, Combobox e Autocomplete; testar estado transitório, callbacks e FormData.
- [x] 2.5 Corrigir divergências em DatePicker, TimePicker, Select, FileUpload e controles nativos; documentar limites deliberados.
- [x] 2.6 Agregar falhas de orçamento em `inspect:packages` com `AggregateError` e cobrir múltiplos excessos em `quality-budget.test.mjs`.

## 3. Documentação e regressão

- [x] 3.1 Documentar reset OTP, story e exemplo executável com snippet sincronizado, changelog e regressões dos quatro primeiros controles e E2E OTP.
- [x] 3.2 Atualizar documentação pública, stories/exemplos afetados e changelog conforme impacto.
- [x] 3.3 Adicionar testes unitários e E2E em navegador real React 19, incluindo acessibilidade, temas e consumo Next.js/CSS compilado.

## 4. Validação

- [x] 4.1 Formatar arquivos e executar `npm run format`, lint, build, typecheck e test:quality; executar E2E afetados sem falhas.
- [x] 4.2 Executar `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` e revisar o diff e evidências antes de concluir.

## Evidências

- SHA de código final da implementação: `fabfc00`; HEAD com archive: `b17b854` (somente OpenSpec/specs, sem mudança de comportamento). Archive: `openspec/changes/archive/2026-12-08-issue-398-native-form-reset/`. Validação local: `npm run format`, lint, build, typecheck, test:quality, `inspect:packages`, `native-form-reset` E2E (15/15 nos três navegadores), OpenSpec strict 73/73. Aguardar CI, Security Gate e Pages no HEAD `b17b854`.
