## ADDED Requirements

### Requirement: Linhas expansíveis controladas

Com `renderExpandedRow` e `onExpandedChange`, `AdsSmartTable` MUST exibir uma coluna de expansão com um botão por linha expansível (`aria-expanded`, `aria-controls` e nome de `labels.expandRow`/`labels.collapseRow`). `expandedIds` MUST ser a fonte da verdade, com a lista completa emitida a cada alternância. O detalhe MUST ocupar todas as colunas e existir no DOM somente quando expandido.

#### Scenario: Expandir e recolher pelo teclado

- **WHEN** a pessoa foca o botão de expansão de uma linha e pressiona Enter ou Space
- **THEN** `onExpandedChange` recebe a lista com o id da linha, o detalhe aparece abaixo dela com `aria-expanded="true"` no botão e o foco permanece no botão; ativar de novo recolhe e remove o detalhe do DOM

#### Scenario: Estado controlado e outras páginas

- **WHEN** `expandedIds` contém ids que não estão na página exibida, ou o consumidor não aplica a lista recebida
- **THEN** os ids de outras páginas são preservados na próxima emissão e, sem aplicar, a tabela continua exibindo o estado anterior

#### Scenario: Linha sem detalhe

- **WHEN** `isRowExpandable` retorna falso para uma linha
- **THEN** a linha não tem botão de expansão e nenhum detalhe é renderizado para ela, mesmo se o id estiver em `expandedIds`

#### Scenario: Textos configuráveis

- **WHEN** o consumidor define `labels.expandRow`, `labels.collapseRow` ou `labels.expandColumn`, na prop ou pelo `AdsProvider`
- **THEN** os nomes acessíveis dos botões e do cabeçalho da coluna de expansão usam esses textos, com padrão em pt-BR

### Requirement: Rodapé de totais por coluna

Colunas com `footer` MUST ter o conteúdo renderizado em um rodapé `tfoot`, alinhado como a coluna e com a largura controlada dela, apenas para colunas visíveis e apenas quando há linhas exibidas. O cálculo e a formatação dos totais MUST ser do consumidor: a tabela MUST NOT somar valores nem incluir o rodapé em `onExport`. Sem nenhum `footer` em coluna visível, nenhum `tfoot` MUST ser renderizado.

#### Scenario: Totais alinhados às colunas

- **WHEN** colunas numéricas informam `footer` com os totais calculados pelo consumidor
- **THEN** o rodapé exibe cada total sob a sua coluna, com o mesmo alinhamento das células, e as células das colunas de expansão e seleção ficam vazias

#### Scenario: Coluna oculta e estados

- **WHEN** uma coluna com `footer` é ocultada, ou a tabela está carregando, em erro ou sem linhas
- **THEN** o total dessa coluna não é exibido e, nos estados, nenhum rodapé é renderizado, inclusive sem linhas com `emptyState` falsy (`false` ou texto vazio), com ou sem virtualização

### Requirement: Expansão e totais combinados com os demais recursos

Expansão e rodapé MUST funcionar com seleção, ordenação, visibilidade de colunas, densidade, `striped`, redimensionamento e paginação, sem alterar o estado controlado desses recursos. Com `striped`, a paridade das listras MUST acompanhar o índice dos dados, e a linha de detalhe MUST ficar fora das listras. Com virtualização válida, a expansão MUST NOT ser oferecida e o rodapé MUST continuar disponível, fixo na base da região rolável e contado nas linhas ARIA, sem encobrir o controle focado.

#### Scenario: Seleção, ordenação e listras com detalhe aberto

- **WHEN** uma linha está expandida em uma tabela com seleção, ordenação e `striped`
- **THEN** selecionar e ordenar seguem funcionando, as listras das linhas seguintes não invertem por causa do detalhe e a linha selecionada continua distinguível

#### Scenario: Virtualização tem precedência

- **WHEN** `virtualization` válida é combinada com as props de expansão e com `footer` nas colunas
- **THEN** nenhuma coluna de expansão é exibida, `aria-rowcount` conta cabeçalho, todas as linhas e o rodapé (com `aria-rowindex` do rodapé após a última linha; sem `footer`, só cabeçalho e linhas) e o rodapé de totais fica fixo na base da região rolável, sem encobrir controles focados por teclado na borda inferior, com a reserva inferior de rolagem acompanhando a altura real do rodapé (inclusive conteúdo alto ou com quebra e mudanças de altura)

#### Scenario: Acessibilidade

- **WHEN** a tabela com expansão e totais é verificada com `axe` nos temas claro e escuro, com detalhe aberto e recolhido
- **THEN** não há violações, o botão de expansão tem foco visível e alvo de ponteiro de ao menos 24 px
