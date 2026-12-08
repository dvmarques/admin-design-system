## Why

A issue #398 identifica risco de divergência entre o reset HTML e o estado React de controles compostos. O perfil é **Critical**, pois envolve comportamento público transversal, acessibilidade e consumidores.

## What Changes

- Inventariar os controles nativos e compostos e reproduzir divergências em React 19, com evidência em navegador.
- Corrigir resets não cancelados, preservar valores controlados e evitar callbacks de edição durante reset.
- Documentar limites de associação nativa, atualizar exemplos e testar regressões.
- Fora do escopo: React 18, novos contratos de submissão, redesign, dependências de runtime e alterações não relacionadas.

## Capabilities

### Modified Capabilities

- `form-controls`: contrato transversal de reset nativo para controles que participam de formulários HTML.

## Impact

- `packages/components`: controles nativos e compostos, testes e contratos de formulário.
- `apps/admin-demo` e `apps/docs`: exemplos de consumo público e Storybook; E2E em navegador.
- Changelog público para correções comprovadas; sem alteração de tokens, CSS ou exports prevista.
- Tooling de distribuição: `inspect:packages` passa a agregar falhas de orçamento com `AggregateError`; teste Node cobre múltiplos excessos na mesma execução.
