# Tarefas

## 1. Versão de referência

- [ ] 1.1 Fixar as duas validações da CI em `@fission-ai/openspec@2.2.0`; nenhuma ocorrência de `@latest`. Concluída quando `rg "openspec@"` em `.github` mostrar apenas 2.2.0.
- [ ] 1.2 Atualizar a versão de referência e os comandos em `AGENTS.md`, `docs/openspec-commands.md`, `docs/development.md`, `docs/integrated-admin-compositions.md` e `docs/security/workflow-hardening.md`. Concluída quando nenhum desses arquivos citar 1.15.0 como referência vigente.

## 2. Skills geradas

- [ ] 2.1 Executar `openspec update .` com 2.2.0 e revisar o diff de cada skill e dos novos arquivos (`.agents/skills/openspec/`, `.openspec-target`).
- [ ] 2.2 Aplicar a decisão de layout do `design.md` (cópias em `.claude/skills` e `.cursor/skills`, sem symlinks), ajustando `scripts/sync-agent-skills.mjs` e seus testes se necessário. Concluída quando `npm run check:agent-skills` passar e `git ls-files -s` não listar symlinks (modo 120000) nessas pastas.
- [ ] 2.3 Confirmar idempotência com `openspec update . --dry-run --json` e preservação de `openspec/config.yaml`, schema e skills próprias.

## 3. Verificação

- [ ] 3.1 Executar `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` e registrar o resultado em `validation.md`.
- [ ] 3.2 Formatar os arquivos alterados com `npx prettier --write` e executar `npm run format`.
- [ ] 3.3 Executar `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality` e `npm run test:e2e`, registrando resultados e impedimentos; nenhum snapshot deve ser atualizado.
- [ ] 3.4 Confirmar a CI Linux no SHA da PR, incluindo as duas validações OpenSpec em 2.2.0.
- [ ] 3.5 Registrar no corpo da PR a justificativa de ausência de nota pública no `CHANGELOG.md` (mudança interna de tooling) e vincular a issue correspondente.
