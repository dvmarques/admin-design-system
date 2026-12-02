# Validação da atualização OpenSpec 2.2.0

Executada em Linux (sessão de agente na nuvem), Node 24.23.0 e npm 11.19.1, sem `openspec.cmd`; CLI via `npx --yes @fission-ai/openspec@2.2.0`.

- `openspec update .` 2.2.0: skills regeneradas; `.claude/skills/openspec*` passaram a ser symlinks para `.agents/skills`. Nenhuma pasta `.cursor/skills` é criada.
- `openspec update . --dry-run --json`: sem alterações, notas ou falhas.
- `openspec validate --all --strict --no-interactive` (2.2.0): 74 itens aprovados, nenhuma falha.
- `npm run check:agent-skills`: aprovado.
- `scripts/verify-workflow-supply-chain.mjs`: regex ajustada de 1.15.0 para 2.2.0; `npm run test:ci` aprovado (162 testes, 142 aprovados, 0 falhas, demais ignorados).
- `npm run format` (Prettier): aprovado.

Não executados nesta sessão: `npm run lint`, `build`, `typecheck`, `test:quality` completo e `test:e2e`. A mudança não toca `packages/*`, `apps/*` nem estilos; a validação integral fica a cargo da CI Linux da PR. Nenhum snapshot foi alterado.
