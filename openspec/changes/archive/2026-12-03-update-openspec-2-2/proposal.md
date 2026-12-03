# Atualizar OpenSpec para 2.2.0

## Why

O CLI de referência do projeto (CI, `AGENTS.md`, guias e skills geradas) está fixado em 1.15.0, enquanto a versão estável atual no npm é 2.2.0. O ambiente de desenvolvimento em nuvem passou a disponibilizar um único OpenSpec 2.2.0 para todos os repositórios. Manter o `admin-design-system` em 1.15.0 faz a validação local e a CI divergirem desse ambiente e adia uma migração de major cada vez mais ampla.

Observado em verificação prévia (somente leitura, em cópia descartável): `validate --all --strict --no-interactive` passa com 2.2.0 nos 73 itens atuais, sem ajuste de specs. Em contrapartida, `openspec update` 2.2.0 muda o layout das skills geradas (ver Compatibilidade das skills).

## What Changes

- Fixar as duas validações OpenSpec da CI (`.github/workflows/ci.yml`) em `@fission-ai/openspec@2.2.0`, sem `@latest`.
- Atualizar a versão de referência e o procedimento em `AGENTS.md`, `docs/openspec-commands.md`, `docs/development.md`, `docs/integrated-admin-compositions.md` e `docs/security/workflow-hardening.md`.
- Regenerar as skills OpenSpec de Codex, Claude Code e Cursor com `openspec update .` 2.2.0, revisando o diff, preservando `openspec/config.yaml`, o schema `spec-driven` e as skills próprias.
- Adotar o layout do OpenSpec 2.x (arquivos em `.agents/skills`, symlinks em `.claude/skills`), ajustando `AGENTS.md` e os guias.
- Estender o mesmo padrão às skills próprias (`adaptive-ai-workflow`, `design-taste-frontend`, `high-end-visual-design`, `redesign-existing-projects`): `.claude/skills` passa a conter symlinks em vez de cópias, e `scripts/sync-agent-skills.mjs` cria e verifica esses links (escopo adicional autorizado pelo usuário).
- Atualizar o Playwright de 1.65.1 para 1.65.2 (`package.json`, lockfile, quatro workflows com a imagem `v1.65.2-noble` por digest, verificação de supply chain e documentação), escopo adicional autorizado pelo usuário.
- Fora do escopo: alterações de produto, identidade visual, APIs públicas, dependências de runtime, skills próprias, schema/regras de `openspec/config.yaml` e a adoção dos workflows extras do 2.x (`new`, `continue`, `ff`, `bulk-archive`, `verify`, `onboard`).

## Capabilities

Nenhuma capability nova ou modificada. Atualização de tooling sem mudança nos requisitos observáveis; `skip_specs: true` em `.openspec.yaml`.

## Compatibilidade das skills

`openspec update .` 2.2.0, testado em worktree descartável, (a) reescreve `.agents/skills/openspec-*` e adiciona `.agents/skills/openspec/` (com `references/`) e `.agents/skills/.openspec-target`; (b) substitui as cópias em `.claude/skills/openspec-*` e `.cursor/skills/openspec-*` por **symlinks** para `.agents/skills`. `AGENTS.md` determinava cópia, não symlink, por causa do Windows, e o CLI 2.2.0 não oferece opção para evitar isso. Decisão do usuário: adotar o padrão novo e ajustar `AGENTS.md` (ver `design.md`).

## Impact

Afeta `.github/workflows/ci.yml`, documentação, `AGENTS.md`, `.agents/skills/openspec*`, `.claude/skills/openspec*`, `.cursor/skills/openspec*` `docs/agent-setup.md`, `docs/licensing.md`, `scripts/sync-agent-skills.mjs` (e novo teste) e `package.json` (`test:ci`). Não altera `packages/*`, `apps/*`, APIs `Ads*`, CSS ou bundles. Aplicações consumidoras não são afetadas; biblioteca e demonstração não exigem implementação. Sem efeito para consumidores dos pacotes, portanto sem nota pública no `CHANGELOG.md`; justificar a ausência no corpo da PR, conforme `AGENTS.md`.

## Perfil de execução

Standard: toca CI, política de agentes e o layout de skills compartilhadas entre três ferramentas e Windows/Linux, sem runtime, contratos públicos, estilos ou dependências. Todos os gates de validação aplicáveis permanecem obrigatórios.
