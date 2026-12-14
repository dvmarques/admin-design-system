## Context

Node 24, TypeScript 6 e React 19 atendem aos requisitos de Storybook 11. O framework exige core 11 e o addon Docs deve acompanhar a versão. O guia oficial (https://storybook.js.org/docs/releases/migration-guide) descreve `initialGlobals`, viewports e docgen de servidor.

## Goals / Non-Goals

Preservar os contratos de documentação, API, navegação, estilos e segurança da publicação. Não alterar Client/Server Components, Tailwind, tokens, CSS distribuído ou bundle de bibliotecas.

## Decisions

- Versões diretas exatas 11.0.5; resolver transitivas com npm 11.19.1 sem force ou legacy peers.
- Docgen de servidor padrão em vez do builder docgen depreciado; retirar a dependência direta e o override do plugin antigo se não houver outros consumidores.
- Migrar o tema inicial e os viewports das stories móveis sem converter CSF 3 em CSF 4.
- Manter os testes de catálogo, tabela, exemplos, temas, CSP e Pages; não afrouxar expectativas diante de falhas.
- Grupo específico Storybook precede os grupos genéricos no Dependabot, incluindo major.

## Risks / Trade-offs

A nova inferência pode afetar Controls/Autodocs e os recursos publicados no subcaminho. Confirmar build e testes de saída, Pages e matriz E2E. Não modificar baselines automaticamente. Rollback: reverter a PR de migração; manter 10.6.9 até resolução.

## Dependência de testes explícita

A CI da migração revelou que oito suítes importavam `@testing-library/user-event` indiretamente fornecido pelo Storybook 10. O Storybook 11 deixou de fornecê-lo. Declarar a mesma versão anteriormente resolvida (14.6.8) como dependência direta de desenvolvimento, preservando os testes e o lockfile dos demais pacotes. Revalidar com `npm ci` e Vitest; não alterar assertions nem cobertura.
