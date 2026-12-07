## Why

A coluna da sidebar desktop no layout `sidebar-header` fica com uma faixa de fundo do shell junto ao footer quando a navegação tem cabeçalho próprio (#390). A quebra visual afeta temas e personalizações.

Perfil **Critical**: mudança localizada no CSS público distribuído, com impacto visual em consumidores.

## What Changes

- Garantir continuidade da superfície da sidebar até a base do shell.
- Preservar footer, geometria, rolagem e responsividade.
- Cobrir regressão no navegador e atualizar o exemplo visual.

Fora do escopo: novos tokens, props, dependências ou mudanças de identidade visual.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `admin-shell-layout`: continuidade da superfície junto ao footer.

## Impact

- Biblioteca: `@dvmarques/admin-ds-admin/styles.css`, sem alteração de API React ou tokens.
- Consumidores: Demo Next.js e Storybook; regressão no CSS compilado.
