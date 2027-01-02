## Why

A issue #467 aponta duas limitações documentadas da `AdsSmartTable`: sem linhas expansíveis e sem rodapé de totais. Expansão combina com detalhe rápido sem sair da lista; totais são pedido clássico de listagem administrativa/financeira. Edição inline fica fora desta issue.

## What Changes

- Linhas expansíveis controladas em `AdsSmartTable` (`@dvmarques/admin-ds-admin`): `renderExpandedRow` + `expandedIds`/`onExpandedChange` habilitam uma coluna de expansão com botão por linha (`aria-expanded`/`aria-controls`, nomes via `labels.expandRow`/`labels.collapseRow` e cabeçalho `labels.expandColumn`, também pelo `AdsProvider`). `isRowExpandable` retira o botão de linhas sem detalhe. O detalhe é uma linha própria logo abaixo da linha de dados, ocupando todas as colunas, renderizada só quando expandida; o estado continua do consumidor, como ordenação, seleção e colunas.
- Rodapé de totais por coluna: o campo opcional `footer` de `AdsSmartTableColumn` é renderizado em `tfoot` alinhado à coluna (mesmo alinhamento e largura controlada), seguindo as colunas visíveis. O cálculo e a formatação dos totais são do consumidor; a tabela não soma valores.
- Combinações definidas: expansão funciona com seleção, ordenação, colunas ocultas, densidade, `striped` (paridade pelo índice dos dados, detalhe fora das listras) e redimensionamento. Com virtualização válida, a expansão não é oferecida (a altura fixa por linha é o contrato da virtualização e o detalhe tem altura livre); o rodapé de totais continua disponível e fica fixo na base da região rolável virtualizada. Detalhe e rodapé não aparecem nos estados de carregamento, erro e vazio.
- Story nova, catálogo do demo (`/catalogo/smart-table`) com os dois recursos, docs de integração, inventário visual com inspeção humana pendente, changelog 0.1.9 e snapshot de API atualizados.

Fora do escopo: edição inline, expansão com virtualização, soma automática de totais, agrupamento de linhas e qualquer dependência nova.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `smart-table`: linhas expansíveis controladas e rodapé de totais por coluna, com as combinações e precedências acima.

## Impact

Pacote `admin` (props e campo de coluna novos, todos opcionais, sem breaking), demo/catálogo e Storybook, docs e changelog. Budgets de bundle recalibrados pela regra do repo e pisos de cobertura mantidos ou elevados pela catraca.
