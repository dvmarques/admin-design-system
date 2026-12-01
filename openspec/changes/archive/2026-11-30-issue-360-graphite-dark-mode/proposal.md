## Why

A paleta escura atual é predominantemente azulada. A issue #360 propõe experimentar Graphite para favorecer a leitura de tabelas, formulários e operações administrativas, sem alterar o tema claro.

Perfil **Critical**: modifica tokens públicos e CSS distribuído, com impacto transversal em componentes, Admin Shell, Demo e Storybook.

## What Changes

- Aplicar Graphite aos papéis semânticos do tema escuro, incluindo superfícies, texto, ações e estados.
- Preservar os tokens existentes, seleção de tema e personalização; adicionar papéis de botão com as cores anteriores no tema claro.
- Alinhar os fundos padrão do cabeçalho e da sidebar à superfície elevada, inclusive na Demo sem override.
- Validar contraste, estados, consumo, responsividade e comparativos visuais.

Fora do escopo: redesenho, novas dependências, alterações em aplicações externas ou publicação de release.

## Capabilities

### Modified Capabilities

- `design-tokens`: identidade neutra do tema escuro e preservação do contrato de personalização.
- `admin-shell-layout`: mesma superfície padrão para cabeçalho e sidebar, com overrides independentes.

## Impact

`@dvmarques/admin-ds-tokens` (CSS e metadados distribuídos), `components`, `admin`, Admin Demo e Storybook. Nenhuma API React nova. A Demo usa o padrão do shell; consumidores continuam livres para configurar a região. O botão primário usa papéis dedicados; personalizações de botão devem ajustar também os novos tokens.
