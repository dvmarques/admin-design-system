## Why

O controle lateral de `AdsAdminShell` no layout `sidebar-header` combina o fundo da sidebar personalizada com texto global, podendo perder contraste. As barras de rolagem nativas também podem destoar de superfícies personalizadas (#417).

Perfil **Critical**: CSS público, personalização e acessibilidade em diferentes temas e navegadores.

## What Changes

- Garantir um par semântico de fundo e texto no controle lateral, com overrides públicos opcionais.
- Permitir personalização independente das barras nativas da navegação desktop e do main, sem ocultá-las por padrão.
- Preservar foco, teclado, nomes acessíveis, geometria e rolagem independente; respeitar alto contraste e preferências do sistema.

Fora do escopo: scrollbar artificial, mudanças de DOM ou API React, dependências, cores de marca e alterações no Drawer móvel.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `admin-shell-layout`: contraste do controle e personalização das regiões roláveis.

## Impact

- Biblioteca: CSS público de `@dvmarques/admin-ds-admin`, sem mudanças nos tokens globais.
- Consumidores: CSS compilado, Demo Next.js e Storybook; documentação e testes de navegador.
