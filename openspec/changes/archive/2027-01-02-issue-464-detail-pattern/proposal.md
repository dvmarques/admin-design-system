## Why

A issue #464 pede o padrão de página de detalhe que falta no catálogo: existe lista (`AdsListFlow`) e formulário em etapas (`AdsStepForm`), mas nada para ver um registro — sem description list e sem timeline de atividade/auditoria, a terceira tela mais comum depois de lista e formulário.

## What Changes

- Novo `AdsDescriptionList` + `AdsDescriptionItem` em `@dvmarques/admin-ds-components`: pares rótulo/valor com semântica `dl`/`dt`/`dd`, densidades confortável/compacta (prop `density` ou herança de `data-density` ancestral), grade responsiva de 1 a 3 colunas, item em largura total, descrição auxiliar, ações por item e valor vazio configurável. Server Component, sem estado.
- Novo `AdsTimeline` + `AdsTimelineItem`: atividade/auditoria como lista ordenada (`ol`/`li`), marcador com avatar do ator (`AdsAvatar`), ícone ou ponto com tom (`AdsBadgeVariant`), título, descrição, carimbo de tempo semântico (`time` com `dateTime`), badge opcional, ações por item e densidades. Server Component, sem estado.
- Sem textos fixos de interface além do símbolo de valor vazio (`—`, trocável por prop): nenhum label novo no `AdsProvider`.
- Stories, catálogo do demo em `/catalogo/description-list` e `/catalogo/timeline` compondo uma página de detalhe, docs de composição de página, inventário visual com inspeção humana pendente, changelog 0.1.9 e snapshot de API atualizados.

Fora do escopo: edição inline dos valores, agrupamento da timeline por data, carregamento/paginação de eventos e qualquer dependência nova. Formatação de datas e textos continua do consumidor.

## Capabilities

### New Capabilities

- `detail-pattern`: padrão de página de detalhe com description list semântica e timeline de atividade/auditoria acessível.

### Modified Capabilities

Nenhuma: os componentes são aditivos e não alteram comportamento existente.

## Impact

Pacote `components` (exports novos, sem breaking), demo/catálogo e Storybook, docs e changelog. Budgets de bundle recalibrados pela regra do repo e pisos de cobertura mantidos ou elevados pela catraca.
