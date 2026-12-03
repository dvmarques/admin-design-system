# Validação da atualização OpenSpec 2.2.0

Executada em Linux (sessão de agente na nuvem), Node 24.23.0 e npm 11.19.1, sem `openspec.cmd`; CLI via `npx --yes @fission-ai/openspec@2.2.0`.

- `openspec update .` 2.2.0: skills regeneradas; `.claude/skills/openspec*` passaram a ser symlinks para `.agents/skills`. Nenhuma pasta `.cursor/skills` é criada.
- `openspec update . --dry-run --json`: sem alterações, notas ou falhas.
- `openspec validate --all --strict --no-interactive` (2.2.0): 74 itens aprovados, nenhuma falha.
- `npm run check:agent-skills`: aprovado.
- `scripts/verify-workflow-supply-chain.mjs`: regex ajustada de 1.15.0 para 2.2.0; `npm run test:ci` aprovado (162 testes, 142 aprovados, 0 falhas, demais ignorados).
- `npm run format` (Prettier): aprovado.

Os itens não executados nesta primeira rodada foram executados depois; ver o complemento abaixo.

## Complemento: merge com `develop`, skills próprias e Playwright 1.65.2

Após merge de `origin/develop` (breadcrumb do shell, #380), conversão das skills próprias em symlinks e atualização do Playwright para 1.65.2 (digest da imagem `v1.65.2-noble` conferido no registry):

- Local, Linux, Node 24.23.0, npm 11.19.1: `npm run lint`, `npm run build`, `npm run typecheck` e `npm run test:quality` aprovados; `npm run format`, `npm run check:agent-skills` e validação OpenSpec estrita (74 itens) aprovados.
- `npx playwright test` local (Playwright 1.65.2): 649 aprovados, 1 ignorado e **10 falhas**, todas `toHaveScreenshot` no Chromium (`admin-demo`, `admin-demo-routes`, `admin-shell-scroll`, `alert`, `data-display`). Nenhum snapshot foi gravado ou alterado. Atribuo a diferença à renderização do ambiente local (fontes e rasterização), pois os baselines Linux são gerados na imagem oficial do Playwright; não foi diagnosticada além disso e as tolerâncias não foram alteradas.
- CI Linux no SHA `66e4a2b` (head antes deste commit): 13 checks aprovados, incluindo Qualidade rápida, Artefatos de distribuição, os quatro E2E (Chromium 1/2 e 2/2, Firefox e WebKit), CodeQL, npm audit e Gitleaks. As duas validações OpenSpec rodaram em 2.2.0.
- O commit seguinte altera apenas `CHANGELOG.md` e artefatos da change; a CI do SHA final é conferida após o push.
