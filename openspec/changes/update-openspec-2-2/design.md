# Design

## Context

Consulte `proposal.md` para motivação e escopo. A CI valida com `npx --yes @fission-ai/openspec@1.15.0` em dois jobs e `AGENTS.md`/guias repetem essa versão. As skills geradas ficam em `.agents/skills`, `.claude/skills` e `.cursor/skills`; as skills próprias vivem em `.agents/skills`, são copiadas para `.claude/skills` por `scripts/sync-agent-skills.mjs` (cópia, não symlink, por causa do Windows) e validadas por `npm run check:agent-skills`. A spec `release-process` exige CLI versionado e multiplataforma na CI, sem fixar versão. Não há delta de requisitos.

Achados da verificação prévia com 2.2.0: validação estrita passa (73 itens); `update` troca cópias por symlinks em `.claude/` e `.cursor/`, cria `.agents/skills/openspec/` e `.agents/skills/.openspec-target`, e informa seis workflows opcionais não habilitados.

## Goals / Non-Goals

**Goals:** alinhar CI, documentação e skills geradas em 2.2.0 fixo; manter validação equivalente entre Linux (CI), nuvem e Windows; preservar `check:agent-skills` verde.

**Non-Goals:** migrar para o perfil de workflows estendido do 2.x; alterar `openspec/config.yaml`, schema ou specs; atualizar outros repositórios; alterar runtime, contratos públicos ou estilos.

## Decisions

- Fixar `@fission-ai/openspec@2.2.0` nas duas validações da CI, em vez de `latest` (execução variável) ou dependência no lockfile (tooling global via `npx`, como na 1.15.0).
- Regenerar com `openspec update .`, sem editar skills geradas à mão, e confirmar idempotência com `update . --dry-run --json`.
- Usar `skip_specs: true`: atualização de tooling não cria requisitos de produto.
- Layout das skills: **adotar o padrão do OpenSpec 2.x** (decisão do usuário). Os arquivos reais ficam em `.agents/skills` e `.claude/skills/openspec*` são symlinks criados pelo `openspec update`. Mantém-se a cópia apenas para as skills próprias (`sync-agent-skills.mjs`, que não toca nas do OpenSpec). `AGENTS.md` e os guias passam a registrar o padrão e o requisito de `core.symlinks` no Windows. Alternativas descartadas: converter os symlinks em cópias (diverge do que o CLI gera a cada update) e adiar as skills (versões divergentes).
- Não habilitar os workflows extras (`openspec config profile`), mantendo o conjunto atual de seis skills.
- Não há impacto em Server/Client Components, acessibilidade, responsividade, temas, Tailwind, variáveis CSS, distribuição de CSS, composição, contratos públicos, conflitos de estilos ou tamanho de bundle. Stories e exemplos visuais existentes seguem aplicáveis.

## Risks / Trade-offs

- Symlinks exigem `core.symlinks=true` no Windows → documentado em `AGENTS.md` e nos guias; `check:agent-skills` segue cobrindo só as skills próprias e é verificado antes/depois.
- Instruções geradas podem alterar orientações dos agentes → revisar o diff de cada skill e conferir as skills próprias.
- Major novo pode detectar problemas futuros em specs → rodar validação estrita completa; hoje passa sem ajustes.
- Skills de OpenSpec 2.x e CLI 1.15.0 não são intercambiáveis: quem usar a 1.15.0 em outro repositório receberá regeneração divergente → documentar a versão de referência nos guias.

## Migration Plan

Atualizar CI e documentação, regenerar skills, aplicar a decisão de layout, formatar e validar. Reversão: reverter o commit, sem migração de dados nem alteração de tags de release.
