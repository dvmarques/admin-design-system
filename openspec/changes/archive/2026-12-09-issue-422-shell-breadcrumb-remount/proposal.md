## Why

A presença da prop `breadcrumb` altera a árvore de `AdsAdminShell.Main`, remontando o conteúdo e perdendo estado e efeitos (#422). Isso pode provocar ciclos em consumidores que registram a trilha após a montagem.

Perfil **Critical**: comportamento público do shell e compatibilidade do CSS distribuído, embora a API TypeScript permaneça igual.

## What Changes

- Preservar a identidade dos filhos ao adicionar, atualizar ou remover a trilha.
- Preservar o layout sem trilha, sem faixa vazia, padding duplicado ou alteração da rolagem.
- Validar o conteúdo com estado e efeitos, foco, SSR, temas e consumo Next.js.

Fora do escopo: novas props, tokens, dependências, roteamento e mudanças visuais intencionais.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `admin-shell-layout`: estabilidade do conteúdo diante da presença opcional de breadcrumb.

## Impact

- Biblioteca: `@dvmarques/admin-ds-admin`, API existente de Main e CSS compilado.
- Demonstração e integração: exemplo interativo no Storybook, Demo Next.js, testes unitários e E2E, documentação e changelog.
