## 1. Implementação

- [x] 1.1 Ajustar alinhamento do AdsAlert sem título/ações e dismissível, preservando API, classes públicas e layout estruturado.
- [ ] 1.2 Adicionar regressões unitárias de alinhamento, composição e acessibilidade.

## 2. Demonstração e integração

- [x] 2.1 Adicionar exemplos no Storybook e Admin Demo: texto curto com e sem link e título com descrição longa.
- [ ] 2.2 Adicionar E2E de geometria, responsividade, temas e fechamento usando CSS compilado no Next.js.
- [x] 2.3 Registrar o impacto público no CHANGELOG e orientar remoção dos overrides.

## 3. Validação

- [ ] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, qualidade, consumo e E2E), confirmar ausência de falhas em `npm run test:e2e`; para diagnóstico usar `npm run test:e2e:verbose`.
- [x] 3.3 Validar OpenSpec estritamente com `openspec.cmd validate --all --strict` ou equivalente Linux fixado na CI.
- [ ] 3.4 Revisar diff, acessibilidade e snapshots; se necessário, atualizar somente diferenças intencionais revisadas pelo workflow Linux de baselines.
