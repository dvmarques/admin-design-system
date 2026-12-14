## Why

A PR #426 atualiza apenas o framework React/Vite para Storybook 11, incompatível com core e addon Docs 10.6.9. A migração deve preservar a referência de API e o catálogo estático.

## What Changes

- Alinhar os três pacotes Storybook em 11.0.5 e regenerar o lockfile pelo npm.
- Migrar tema inicial e viewports; adotar docgen de servidor com TypeScript 6.
- Agrupar versões Storybook no Dependabot, inclusive majors, sem afrouxar os gates.
- Preservar stories CSF 3, MDX, API pública, estilos, acessibilidade, responsividade e publicação Pages.

Fora de escopo: migração CSF 4, componentes, demo Next.js, tokens, React, TypeScript, snapshots e permissões.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `component-documentation`: preservar a documentação navegável e temas na migração de ferramenta; explicitar consistência das dependências do catálogo.

## Impact

Perfil Standard: mudança de tooling do workspace `@admin-ds/docs`, sem alteração da API ou dos pacotes distribuídos. A CI e o Pages verificam regressões do catálogo e dos consumidores. Se houver impacto público, reavaliar como Critical. Issue #432; origem #426.
