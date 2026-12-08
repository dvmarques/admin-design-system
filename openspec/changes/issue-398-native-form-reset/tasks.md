## 1. Auditoria

- [x] 1.1 Inventariar controles e registrar hipóteses estáticas por família em `audit.md`.
- [ ] 1.2 Reproduzir as hipóteses em navegador React 19 e registrar evidências por controle.

## 2. Implementação por família

- [x] 2.0 Escrever a primeira implementação para OTP, PasswordInput, MultiSelect e FileUpload com helper interno de reset; adicionar cobertura inicial e exemplos OTP. Correções ainda não verificadas em navegador.

- [ ] 2.1 Corrigir divergências comprovadas em OTP, PasswordInput e MaskedInput; testar cancelamento, defaults, controle e associação externa.
- [ ] 2.2 Corrigir divergências comprovadas em MultiSelect, Combobox e Autocomplete; testar estado transitório, callbacks e FormData.
- [ ] 2.3 Corrigir divergências comprovadas em DatePicker, TimePicker, Select, FileUpload e controles nativos; documentar limites deliberados.

## 3. Documentação e regressão

- [ ] 3.1 Atualizar documentação pública, stories/exemplos afetados e changelog conforme impacto.
- [ ] 3.2 Adicionar testes unitários e E2E em navegador real React 19, incluindo acessibilidade, temas e consumo Next.js/CSS compilado; não atualizar snapshots sem revisão visual intencional.

## 4. Validação

- [ ] 4.1 Formatar arquivos e executar `npm run format`, lint, build, typecheck e test:quality; executar `npm run validate` e `npm run test:e2e` sem falhas (diagnóstico: `npm run test:e2e:verbose`).
- [ ] 4.2 Executar `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` e revisar o diff e evidências antes de concluir.
