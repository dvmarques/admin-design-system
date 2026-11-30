## Why

A paleta escura atual é predominantemente azulada. A issue #360 propõe experimentar Graphite para favorecer a leitura de tabelas, formulários e operações administrativas, sem alterar o tema claro.

Perfil **Critical**: modifica tokens públicos e CSS distribuído, com impacto transversal em componentes, Admin Shell, Demo e Storybook.

## What Changes

- Aplicar Graphite aos papéis semânticos do tema escuro, incluindo superfícies, texto, ações e estados.
- Preservar nomes, exports, seleção de tema, personalização e valores do tema claro.
- Demonstrar a barra lateral mais escura na aplicação de referência usando o override público existente.
- Validar contraste, estados, consumo, responsividade e comparativos visuais.

Fora do escopo: redesenho, novas dependências, alterações em aplicações externas ou publicação de release.

## Capabilities

### Modified Capabilities

- `design-tokens`: identidade neutra do tema escuro e preservação do contrato de personalização.

## Impact

`@dvmarques/admin-ds-tokens` (CSS e metadados distribuídos), `components`, `admin`, Admin Demo e Storybook. Nenhuma API React nova. A Demo aplica o override de sidebar; consumidores continuam livres para configurar a região. A mudança deve ser reversível nos tokens sem alterar componentes.
