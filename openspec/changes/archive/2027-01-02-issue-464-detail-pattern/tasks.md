## 1. Componentes em components

- [x] 1.1 `AdsDescriptionList`/`AdsDescriptionItem`: `dl`/`dt`/`dd`, densidades, colunas responsivas, largura total, descrição, ações por item, valor vazio e exports com tipos
- [x] 1.2 `AdsTimeline`/`AdsTimelineItem`: lista ordenada, marcador avatar/ícone/ponto com tom, `time dateTime`, badge, ações, densidades e exports com tipos
- [x] 1.3 CSS só com tokens, incluindo `forced-colors`, sem dependência nova
- [x] 1.4 Testes de semântica, densidades, valor vazio, ações, marcador, temas e axe
- [x] 1.5 Correções de revisão: densidade do ancestral mais próximo, ponto com tom em forced-colors, ações sem overflow em espaço estreito e carimbo localizado sem `dateTime` como texto comum, com regressões unitárias e E2E

## 2. Demonstração, documentação e testes

- [x] 2.1 Stories dos dois componentes com estados e densidades
- [x] 2.2 Catálogo do demo em `/catalogo/description-list` e `/catalogo/timeline` compondo página de detalhe
- [x] 2.3 Docs de composição, inventário visual com inspeção humana pendente e changelog 0.1.9
- [x] 2.4 Snapshot de API atualizado, budgets recalibrados pela regra e pisos de cobertura pela catraca
- [x] 2.5 E2E da página de detalhe no catálogo (semântica e axe)

## 3. Validação

- [x] 3.1 `npm run format`
- [x] 3.2 Lint, typecheck, testes, cobertura, build, `verify:types`, `verify:distribution`, `check:api`, `check:deadcode`, `test:ci`
- [x] 3.3 `openspec validate --all --strict` com a CLI 2.2.0 fixada e nenhuma change ativa ao fim
