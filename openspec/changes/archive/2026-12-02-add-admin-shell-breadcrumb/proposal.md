## Why

A issue #378 solicita uma trilha opcional persistente abaixo do header, sem obrigar consumidores a reproduzir a estrutura de rolagem do shell.

Perfil **Critical**: alteração de API pública, CSS distribuído, responsividade e acessibilidade.

## What Changes

- Adicionar a prop opcional `breadcrumb?: ReactNode` a `AdsAdminShellMainProps`, para composição de `AdsBreadcrumb` pela aplicação.
- Integrar a faixa ao header visualmente, com sombra abaixo da faixa e sem espaço reservado quando ausente.
- Preservar os layouts standard e sidebar-header, sidebar expandida/recolhida, drawer, footer e landmark main.
- Na biblioteca, implementar contrato, estilos e testes; na Demo Next.js e no Storybook, demonstrar consumo público, navegação e estados.
- Fora do escopo: geração de trilhas, roteamento, alterações na API de AdsBreadcrumb, novos tokens obrigatórios e redesign.

## Capabilities

### New Capabilities

### Modified Capabilities

- `admin-shell-layout`: composição opcional de breadcrumb persistente e integração com header.

## Impact

Pacote admin (tipo público, shell e CSS); components (consumo de AdsBreadcrumb sem alteração de contrato); apps/admin-demo, apps/docs, e2e e documentação. Sem novas dependências. Compatibilidade retroativa para consumidores sem a prop.
