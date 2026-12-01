## Why

O ADS precisa de links de texto consistentes em superfícies e temas, sem depender de roteadores ou estilos globais do consumidor.

Perfil: **Critical**, por incluir API pública, CSS distribuído e acessibilidade.

## What Changes

- Adicionar `AdsLink` e `AdsLinkProps` a `components`, com âncora nativa e composição com um componente de roteamento fornecido pelo consumidor.
- Disponibilizar tokens semânticos de componente para cor, hover, foco e visitado, com sublinhado permanente.
- Documentar e demonstrar no Storybook e no catálogo Next.js, inclusive em tabela.
- Não migrar links existentes, nem alterar navegação, breadcrumb, paginação ou APIs das aplicações consumidoras.

## Capabilities

### New Capabilities

- `ads-link`: link textual acessível, tematizável e independente de roteamento.

### Modified Capabilities

Nenhuma.

## Impact

`packages/components`, `apps/docs`, `apps/admin-demo`, testes e changelog. Sem dependências de runtime adicionais. A API é aditiva.
