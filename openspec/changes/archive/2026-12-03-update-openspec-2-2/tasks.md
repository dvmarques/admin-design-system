# Tarefas

## 1. Versão de referência

- [x] 1.1 Fixar as duas validações da CI em `@fission-ai/openspec@2.2.0`; nenhuma ocorrência de `@latest`. Concluída quando `rg "openspec@"` em `.github` mostrar apenas 2.2.0.
- [x] 1.2 Atualizar a versão de referência e os comandos em `AGENTS.md`, `docs/openspec-commands.md`, `docs/development.md`, `docs/integrated-admin-compositions.md` e `docs/security/workflow-hardening.md`. Concluída quando nenhum desses arquivos citar 1.15.0 como referência vigente.

## 2. Skills geradas

- [x] 2.1 Executar `openspec update .` com 2.2.0 e revisar o diff de cada skill e dos novos arquivos (`.agents/skills/openspec/`, `.openspec-target`).
- [x] 2.2 Adotar o layout 2.x: `.claude/skills/openspec*` como symlinks para `.agents/skills`; atualizar `AGENTS.md`, `docs/openspec-commands.md` e `docs/agent-setup.md` (symlinks, `core.symlinks` no Windows). Concluída quando `npm run check:agent-skills` passar e os symlinks estiverem versionados (modo 120000).
- [x] 2.3 Confirmar idempotência com `openspec update . --dry-run --json` e preservação de `openspec/config.yaml`, schema e skills próprias.

- [x] 2.4 Converter as skills próprias em symlinks: reescrever `scripts/sync-agent-skills.mjs` (criar e verificar links), adicionar `scripts/sync-agent-skills.test.mjs` ao `test:ci`, atualizar `AGENTS.md`, `docs/agent-setup.md` e `docs/licensing.md`. Concluída quando `npm run check:agent-skills` e `npm run test:ci` passarem e as quatro skills próprias estiverem versionadas como symlinks (modo 120000).

- [x] 2.5 Atualizar o Playwright para 1.65.2 em `package.json`, lockfile, `ci.yml`, `pages.yml`, `visual-audit.yml`, `update-visual-baselines.yml`, `verify-workflow-supply-chain.mjs` e documentação, com o digest da imagem conferido no registry. Concluída quando `npm run test:ci` passar e a CI Linux executar os E2E na 1.65.2, sem alterar snapshots.

## 3. Verificação

- [x] 3.1 Executar `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` e registrar o resultado em `validation.md`.
- [x] 3.2 Formatar os arquivos alterados com `npx prettier --write` e executar `npm run format`.
- [x] 3.3 Executar `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality` e `npm run test:e2e`, registrando resultados e impedimentos; nenhum snapshot deve ser atualizado. Local: tudo aprovado, exceto 10 snapshots visuais do Chromium que divergem no ambiente local e passam na CI Linux; ver `validation.md`.
- [x] 3.4 Confirmar a CI Linux no SHA da PR, incluindo as duas validações OpenSpec em 2.2.0.
- [x] 3.5 Registrar nota no `CHANGELOG.md` (por decisão do usuário, apesar de ser tooling) e vincular a issue #383 no corpo da PR.
