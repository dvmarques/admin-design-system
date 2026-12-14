## 1. Dependências e configuração

- [x] 1.1 Alinhar as versões diretas, gerar lockfile pelo npm, verificar a árvore e preservar as atualizações existentes.
- [x] 1.2 Migrar configuração, tema e viewports; atualizar documentação e agrupamento Dependabot.

## 2. Verificação

- [x] 2.1 Confirmar build do catálogo, teste de saída, exemplos, temas, acessibilidade e integração estática Pages, incluindo CSP.
- [x] 2.2 Executar format, lint, build, typecheck, quality, E2E, Security Gate e OpenSpec strict; registrar evidências e limitações.
- [x] 2.3 Revisar o diff final sem alterações indevidas de snapshots, APIs públicas ou proteções.

## Evidências de validação

- SHA `a89b710`: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/49403359941) integralmente aprovada nos jobs aplicáveis, incluindo format, lint, build, typecheck, testes Node, Vitest (93 arquivos, 1725 testes), distribuição, OpenSpec strict e E2E Chromium, Firefox e WebKit.
- [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/49403359888): build e 34 testes aprovados sob o subcaminho de publicação; teste de saída do catálogo também aprovado na CI. [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/49403359892): CodeQL, Gitleaks e npm audit aprovados.
- Revisão do diff: alterações restritas a tooling, dependências, quatro stories de viewport, documentação, configuração Dependabot e OpenSpec; sem mudanças de API pública, snapshots ou workflows permanentes.
- Validação remota: comandos agregados locais não executados por indisponibilidade de DNS e toolchain; verificações equivalentes executadas separadamente na CI. Jobs exclusivos de release/publicação pulados conforme fluxo de PR.
