## 1. Implementação

- [x] 1.1 Estabilizar a árvore de Main e preservar API, landmark, foco e medição condicional.
- [x] 1.2 Preservar padding, sombra e rolagem sem faixa, nos temas e viewports existentes.
- [x] 1.3 Documentar o comportamento e a compatibilidade DOM; registrar changelog público e story interativa.

## 2. Regressão

- [x] 2.1 Cobrir estado, identidade DOM, foco e efeitos de montagem ao alternar a presença do breadcrumb, incluindo valores ausentes.
- [x] 2.2 Cobrir registro após montagem e limpeza da trilha, SSR e hidratação.
- [x] 2.3 Validar consumo Next.js com CSS compilado, layout, temas e acessibilidade em E2E; preservar snapshots, exceto mudança intencional revisada pelo workflow Linux.

## 3. Validação

- [x] 3.1 Formatar arquivos com Prettier e confirmar `npm run format`.
- [x] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E) e confirmar que nenhum E2E falha; diagnosticar com `npm run test:e2e:verbose`.
- [x] 3.3 Validar OpenSpec com `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0 e revisar diff.
- [x] 3.4 Verificar orçamentos de distribuição, revisão e evidências de CI do HEAD.

## Evidências e limitações

- Revisão estática do diff: contêiner e posição dos filhos invariantes; faixa e medição continuam condicionais; estilos de rolagem da faixa não se aplicam sem breadcrumb. Sem mudança de props ou dependências.
- Checkout local indisponível (DNS de github.com); tentativa de `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` falhou por DNS do registry.npmjs.org (EAI_AGAIN). A validação completa foi confirmada pelos comandos equivalentes da CI remota, não por execução local de `npm run validate`.

- CI #2169 ([run 48360536432](https://github.com/dvmarques/admin-design-system/actions/runs/48360536432)), commit `0d10c981cf497f0f2f35b9d0627d827abee197ff`: qualidade rápida (format, lint, build, typecheck, testes Node, release, CI, Vitest e skills), distribuição (build Storybook e Demo, output, orçamentos e peers), OpenSpec strict 2.2.0 e política de develop aprovados. Todos os quatro jobs E2E (Chromium 1/2 e 2/2, Firefox e WebKit) e gate agregado aprovados; smoke de tarballs executado no Chromium 1/2. Skips previstos: validação de release e smoke nos demais jobs. Nenhuma alteração de snapshots ou orçamentos.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/48360536456) aprovado no mesmo SHA. Revisão estática concluída; revisão humana e autorização para archive/merge permanecem gates separados.
