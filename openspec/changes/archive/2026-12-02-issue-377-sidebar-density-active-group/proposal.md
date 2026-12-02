## Why

A sidebar desktop recolhida precisa acomodar mais opções e identificar o grupo que contém a página atual sem exigir CSS privado ou conhecimento do roteador.

## What Changes

- Adicionar `collapsedDensity?: 'default' | 'compact'` a `AdsAdminShell.Navigation`, com padrão existente.
- Adicionar `active?: boolean` a `AdsAdminShell.NavigationGroup`, controlado pelo consumidor, para destaque exclusivamente no desktop recolhido.
- Preservar seleção do filho, disclosure nativo, nomes acessíveis, tooltip e mobile.
- Documentar API e exemplos no pacote admin e Storybook; validar consumo na Demo Next.js e em testes de navegador.

Fora do escopo: roteamento, persistência, expansão automática por rota, alterações de tokens globais, navegação arbitrária ou mobile.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `admin-shell-navigation`: densidade opcional e destaque do grupo ativo recolhido.

## Impact

Pacote `@dvmarques/admin-ds-admin`, tipos públicos de Navigation e NavigationGroup, CSS compilado, Storybook, Demo e testes. Sem breaking changes ou dependências novas. Issue #377.
