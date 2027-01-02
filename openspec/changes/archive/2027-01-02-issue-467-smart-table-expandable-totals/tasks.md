## 1. SmartTable expansível e totais

- [x] 1.1 Linhas expansíveis controladas: `renderExpandedRow`, `expandedIds`/`onExpandedChange`, `isRowExpandable`, botão com `aria-expanded`/`aria-controls` e textos `labels.expandRow`/`collapseRow`/`expandColumn` (prop e `AdsProvider`)
- [x] 1.2 Rodapé de totais: campo `footer` da coluna em `tfoot`, alinhamento e largura da coluna, só colunas visíveis e só com linhas exibidas; fixo na base na virtualização
- [x] 1.3 Combinações: seleção, ordenação, colunas ocultas, densidade, `striped` pela paridade dos dados e redimensionamento; virtualização válida tem precedência sobre a expansão; estados de carregamento, erro e vazio sem detalhe nem rodapé
- [x] 1.4 CSS só com tokens, incluindo foco visível, `forced-colors` e movimento reduzido, sem dependência nova
- [x] 1.5 Testes unitários de expansão, totais, combinações, precedência da virtualização, textos do provider e axe
- [x] 1.6 Revisão: rodapé virtualizado contado em `aria-rowcount`/`aria-rowindex` e espaço inferior de rolagem para o foco não ficar sob o rodapé fixo, com E2E de muitas linhas e overscan zero
- [x] 1.7 Revisão: reserva inferior pela altura real do rodapé (ResizeObserver) com E2E de rodapé alto/reflow e rodapé ausente sem linhas com `emptyState` falsy

## 2. Demonstração, documentação e testes

- [x] 2.1 Story com linhas expansíveis e rodapé de totais
- [x] 2.2 Catálogo do demo em `/catalogo/smart-table` com os dois recursos
- [x] 2.3 Docs de integração, inventário visual com inspeção humana pendente e changelog 0.1.9
- [x] 2.4 Snapshot de API atualizado, budgets recalibrados pela regra e pisos de cobertura pela catraca
- [x] 2.5 E2E de teclado/expansão e totais no catálogo, com axe

## 3. Validação

- [x] 3.1 `npm run format`
- [x] 3.2 Lint, typecheck, testes, cobertura, build, `verify:types`, `verify:distribution`, `check:api`, `check:deadcode`, `test:ci`
- [x] 3.3 `openspec validate --all --strict` com a CLI 2.2.0 fixada e nenhuma change ativa ao fim
