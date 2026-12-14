## Context

Main alterna entre filhos diretos e um fragmento com faixa e contêiner. React reconcilia essas árvores distintas remontando os filhos. A faixa já possui uma fronteira Client Component própria para medir alturas e limpar listeners e variáveis.

## Goals / Non-Goals

**Goals:** manter identidade, estado, foco e efeitos; preservar semântica, geometria, espaçamento, temas e integração sem trilha.

**Non-Goals:** alterar API React, adicionar estado de rota ao shell ou modificar o comportamento da faixa persistente.

## Decisions

- Renderizar o mesmo contêiner de conteúdo em ambos os estados, após uma posição condicional fixa para a faixa. Somente a faixa e a classe modificadora dependem da prop.
- Sem trilha, usar `display: contents` no contêiner sem papel semântico, mantendo os filhos no fluxo de layout original e o padding em Main. Restringir os ajustes de rolagem móvel ao estado com faixa.
- Main continua compatível com Server Components; a medição permanece isolada na faixa cliente. Nenhuma nova dependência, token ou utilitário Tailwind público. CSS segue o build existente.
- Preservar o landmark main único, foco dos controles e links da trilha. Testar adição, remoção e nova adição, inclusive valores ausentes.
- Alternativa rejeitada: manter a faixa sempre montada e escondê-la. Isso reservaria markup e medição desnecessários. Também não basta uma key em filhos que mudam de pai.

## Risks / Trade-offs

- Seletores CSS do consumidor que dependem de filhos DOM diretos de Main sem faixa precisam mirar o contêiner estável ou descendentes. `display: contents` preserva as caixas, não a relação DOM.
- Verificar padding, foco, scroll e temas com CSS compilado, snapshots existentes e orçamento dos pacotes. Não alterar baselines sem revisão visual.
- Reversão: reverter a correção e a nota pública; não há migração de dados.
