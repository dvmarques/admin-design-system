## Context

A seleção nativa já calcula aceitações e rejeições por tipo, tamanho e quantidade antes de atualizar o estado. O filtro de extensão explícita já funciona quando o MIME está vazio.

## Goals / Non-Goals

**Goals:** permitir validação atômica opcional, manter o comportamento padrão e oferecer feedback acessível.

**Non-Goals:** inferir tipos MIME, validar bytes do arquivo, realizar upload ou introduzir uma política de negócio na biblioteca.

## Decisions

- `onValidateSelection?: (selection: AdsFileSelection) => boolean | void` recebe `files` (seleção integral na ordem original), `accepted` e `rejections`. O retorno explícito `false` veta todo o lote; `true` ou ausência de retorno mantém o processamento atual.
- O callback é chamado uma vez para toda seleção não vazia e não bloqueada, mesmo quando todos os arquivos são rejeitados. É anterior a `onFilesChange` e `onReject`. O veto não altera a seleção anterior, nem em estado controlado nem interno. As rejeições locais continuam sendo anunciadas e entregues a `onReject`; para veto por regra própria, o consumidor fornece `error`.
- Usar listas somente leitura no contrato e cópias das listas entregues ao callback. Não alterar a ordem ou prioridade de validação existente. Alternativas: callback apenas informativo não atende ao veto no modo interno; prop de tudo ou nada isolada não permite regras do consumidor.
- `accept=".xml,application/xml,text/xml"` aceita extensão XML explícita sem MIME. Filtro apenas MIME continua exigindo MIME correspondente; não ampliar silenciosamente o filtro de aplicações existentes.
- A fronteira Client Component, o input nativo, foco, ARIA, estados, tokens semânticos e CSS compilado permanecem os mesmos. Não há CSS novo, conflitos adicionais, dependências ou mudança de fronteira entre pacotes; o pequeno acréscimo de lógica não requer biblioteca adicional.

## Risks / Trade-offs

- O veto preserva arquivos anteriores; consumidores que desejam limpá-los devem fazê-lo explicitamente em estado controlado.
- A decisão é síncrona; não aguarda Promises. A API não é uma barreira de segurança, nem garante conteúdo XML válido.
- Rollback: remover o uso da nova prop do consumidor restaura a aceitação parcial padrão.

## Medição de distribuição e correção da CI

Comparação dos builds limpos Linux (Node 24, npm 11.19.1) da [develop, SHA f471928](https://github.com/dvmarques/admin-design-system/actions/runs/47944162566/job/147065141168) e da [PR #393, SHA c23b000](https://github.com/dvmarques/admin-design-system/actions/runs/47945708341/job/147070518864):

- Distribuição completa de components: 722.318 → 723.700 B (+1.382 B), abaixo do limite 762.897 B.
- JS/CSS publicados: 314.923 → 315.376 B (+453 B, cerca de 0,14%), acima do limite 315.000 B. O callback opcional e seu contrato de cópia defensiva acrescentam código ao pacote; não há novas dependências.
- Ajustar somente o limite de JS/CSS publicado para 315.400 B (+400 B, 24 B acima do medido). Preservar os testes de orçamento e os demais limites até medição efetiva. O gzip do novo SHA e os cenários ainda não foram medidos pelo script, que interrompe no primeiro excesso.

A [nova execução, SHA 0e26d65](https://github.com/dvmarques/admin-design-system/actions/runs/47946454252/job/147073177908), confirmou 315.376/315.400 B de JS/CSS e mediu gzip de 94.208 B (base develop: 94.124 B; +84 B, cerca de 0,09%), excedendo o limite 94.200 B em 8 B. Ajustar apenas esse limite para 94.250 B (+50 B, 42 B acima do medido); os demais budgets permanecem inalterados. A inspeção ainda não chegou aos cenários nesta execução.
