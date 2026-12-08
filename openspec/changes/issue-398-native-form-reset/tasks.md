## 1. Auditoria

- [x] 1.1 Inventariar controles e registrar hipóteses estáticas por família em `audit.md`.
- [x] 1.2 Reproduzir as hipóteses em navegador React 19 e registrar evidências por controle.

## 2. Implementação por família

- [x] 2.0 Escrever a primeira implementação para OTP, PasswordInput, MultiSelect e FileUpload com helper interno de reset; adicionar cobertura inicial e exemplos OTP. Testes unitários aprovados; regressão OTP também aprovada em navegador.

- [x] 2.0.1 Escrever a extensão de reset para MaskedInput, Select com placeholder, Combobox, Autocomplete, DatePicker e TimePicker e adicionar regressões unitárias direcionadas (CI 47970536325 aprovada).

- [x] 2.1 Corrigir divergências comprovadas em OTP, PasswordInput e MaskedInput; testar cancelamento, defaults, controle e associação externa.
- [x] 2.2 Corrigir divergências comprovadas em MultiSelect, Combobox e Autocomplete; testar estado transitório, callbacks e FormData.
- [x] 2.3 Corrigir divergências comprovadas em DatePicker, TimePicker, Select, FileUpload e controles nativos; documentar limites deliberados.

## 3. Documentação e regressão

- [x] 3.0 Documentar reset OTP, adicionar story e exemplo executável com snippet sincronizado, changelog da primeira implementação e regressões unitárias dos quatro controles e E2E OTP (CI aprovada).

- [x] 3.1 Atualizar documentação pública, stories/exemplos afetados e changelog conforme impacto.
- [x] 3.2 Adicionar testes unitários e E2E em navegador real React 19, incluindo acessibilidade, temas e consumo Next.js/CSS compilado; não atualizar snapshots sem revisão visual intencional. Matriz aprovada nos três navegadores na CI 47973213956.

## 4. Validação

- [x] 4.1 Formatar arquivos e executar `npm run format`, lint, build, typecheck e test:quality; executar `npm run validate` e `npm run test:e2e` sem falhas (diagnóstico: `npm run test:e2e:verbose`). Etapas equivalentes aprovadas na CI 47973213956 (formatação, lint, tipos, builds, Node, Vitest, distribuição e E2E); os comandos agregadores não foram executados localmente.
- [x] 4.2 Executar `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` e revisar o diff e evidências da entrega completa antes de concluir. CLI strict aprovado (74/74) e diff/evidências revisados na CI 47973213956.
