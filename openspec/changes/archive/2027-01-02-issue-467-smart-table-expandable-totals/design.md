## Context

`AdsSmartTable` é controlada por completo: ordenação, seleção, colunas, larguras e página são estado do consumidor, e cada recurso novo (virtualização, redimensionamento, exportação) entrou como prop opcional combinável. Expansão e totais seguem o mesmo desenho. A virtualização pressupõe altura fixa por linha (`rowHeight`) para calcular a janela e os espaçadores; um detalhe expandido tem altura livre e quebraria esse cálculo e a semântica `aria-rowindex`.

## Goals / Non-Goals

**Goals:** detalhe rápido por linha sem sair da lista, com teclado e ARIA corretos; totais alinhados às colunas, seguindo visibilidade e larguras; nenhuma mudança de marcação ou comportamento sem as props novas.

**Non-Goals:** edição inline, expansão dentro da virtualização, soma ou formatação automática de totais, persistência do estado de expansão.

## Decisions

- **Expansão controlada, como o resto da tabela.** `renderExpandedRow` sozinho não basta: a coluna de expansão só aparece com `onExpandedChange` também, e `expandedIds` é a fonte da verdade. Alternativa considerada: estado interno com `defaultExpandedIds` — rejeitada por quebrar o contrato "a tabela não guarda estado" que a spec já registra para ordenação, seleção e colunas. `onExpandedChange` recebe a lista completa, preservando ids de outras páginas, no mesmo espírito da seleção.
- **Botão real na primeira coluna.** Cada linha expansível tem um `<button>` com `aria-expanded` e `aria-controls` para a linha de detalhe; Enter/Space funcionam nativamente e o foco permanece no botão ao expandir/recolher. O nome acessível vem de `labels.expandRow(rowLabel)`/`labels.collapseRow(rowLabel)` (padrão pt-BR, configurável por prop e pelo `AdsProvider`, como os demais textos). Linha com `isRowExpandable` falso não ganha botão (célula vazia mantém o alinhamento) e nunca renderiza detalhe, mesmo se o id estiver em `expandedIds` — sem botão, não haveria como recolher.
- **Detalhe só no DOM quando expandido.** Nada de linha oculta com `hidden`: conteúdo focável dentro de detalhe recolhido não deve existir para teclado nem leitor de tela. A linha de detalhe ocupa todas as colunas (`colSpan` incluindo expansão e seleção) e não tem realce de hover.
- **Virtualização tem precedência sobre a expansão.** Com `virtualization` válida, a coluna de expansão não é renderizada, mesmo com as props de expansão presentes. Alternativas: desativar a virtualização ao expandir (renderizaria milhares de linhas — penhasco de desempenho) ou estimar a altura do detalhe (quebraria janela, espaçadores e `aria-rowindex`). A precedência é documentada nas props, nas docs e testada.
- **`striped` pela paridade dos dados.** Com expansão, as linhas de dados recebem `data-stripe` pelo índice (como já ocorre na virtualização), para a inserção do detalhe não inverter as listras seguintes; a linha de detalhe fica fora das listras, com fundo próprio de tokens.
- **Totais por coluna, conteúdo do consumidor.** `footer?: ReactNode` em `AdsSmartTableColumn`, renderizado em `tfoot` com o alinhamento e a largura controlada da coluna, só para colunas visíveis e só quando há linhas exibidas (carregamento, erro e vazio não mostram totais possivelmente velhos). Alternativa: prop `footer` da tabela com conteúdo livre — rejeitada porque desalinharia dos valores; alternativa função `(rows) => ReactNode` — desnecessária, o consumidor já tem as linhas e calcula o total fora, inclusive total geral versus total da página. Células de expansão/seleção no rodapé ficam vazias. Na virtualização, o rodapé fica fixo na base da região rolável (`position: sticky`), como o cabeçalho fica no topo.
- **Sem exportação nova.** O rodapé não entra em `onExport` (que emite linhas e colunas de dados) e nenhum tipo novo é exportado: só campos opcionais em tipos existentes e textos novos em `AdsSmartTableLabels`.

## Risks / Trade-offs

- Consumidor que passa expansão e virtualização juntos não vê a coluna de expansão: mitigado com documentação explícita na prop e nas docs de integração.
- Detalhe com conteúdo muito largo rola junto com a tabela na região horizontal, como qualquer célula: comportamento consistente com o restante da grade.
- Bundle do pacote `admin` cresce um pouco (botão, chevron e CSS): medido e recalibrado pela regra do repo, sem dependência nova.
