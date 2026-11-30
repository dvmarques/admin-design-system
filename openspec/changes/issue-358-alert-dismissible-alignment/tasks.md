## 1. Implementação

- [x] 1.1 Ajustar alinhamento do AdsAlert sem título/ações e dismissível, preservando API, classes públicas e layout estruturado.
- [x] 1.2 Adicionar regressões unitárias de alinhamento, composição e acessibilidade.

## 2. Demonstração e integração

- [x] 2.1 Adicionar exemplos no Storybook e Admin Demo: texto curto com e sem link e título com descrição longa.
- [x] 2.2 Adicionar E2E de geometria, responsividade, temas e fechamento usando CSS compilado no Next.js.
- [x] 2.3 Registrar o impacto público no CHANGELOG e orientar remoção dos overrides.

## 3. Validação

- [x] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [x] 3.2 Executar `npm run validate` (lint, build, tipos, qualidade, consumo e E2E), confirmar ausência de falhas em `npm run test:e2e`; para diagnóstico usar `npm run test:e2e:verbose`.
- [x] 3.3 Validar OpenSpec estritamente com `openspec.cmd validate --all --strict` ou equivalente Linux fixado na CI.
- [x] 3.4 Revisar diff, acessibilidade e snapshots; se necessário, atualizar somente diferenças intencionais revisadas pelo workflow Linux de baselines.

## Evidências de validação

- SHA funcional validado: `6c1a7db9cc93be44b6342fb7307a0b02724451cd`.
- [CI](https://github.com/dvmarques/admin-design-system/actions/runs/46491448612): format, lint, builds, tipos, qualidade, distribuição, smoke Next.js externo, Chromium 1/2 e 2/2, Firefox, WebKit e OpenSpec estrito aprovados. A suíte de release foi dispensada por não se tratar de release.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/46491448677) e [GitHub Pages](https://github.com/dvmarques/admin-design-system/actions/runs/46491448622) aprovados.
- A validação equivalente foi executada na CI porque o checkout e o registry npm estavam bloqueados por DNS no ambiente local. O comando agregado `npm run validate` e o Prettier em modo write não foram executados localmente; a formatação foi ajustada manualmente e o check oficial passou.
- Diff revisado estaticamente; os snapshots existentes passaram, sem regeneração. Testes confirmaram alinhamento nos dois temas, conteúdo com link, layout com título e fechamento por teclado.
