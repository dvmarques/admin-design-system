## 1. Implementação

- [ ] 1.1 Estabilizar a árvore de Main e preservar API, landmark, foco e medição condicional.
- [ ] 1.2 Preservar padding, sombra e rolagem sem faixa, nos temas e viewports existentes.
- [x] 1.3 Documentar o comportamento e a compatibilidade DOM; registrar changelog público e story interativa.

## 2. Regressão

- [ ] 2.1 Cobrir estado, identidade DOM, foco e efeitos de montagem ao alternar a presença do breadcrumb, incluindo valores ausentes.
- [ ] 2.2 Cobrir registro após montagem e limpeza da trilha, SSR e hidratação.
- [ ] 2.3 Validar consumo Next.js com CSS compilado, layout, temas e acessibilidade em E2E; preservar snapshots, exceto mudança intencional revisada pelo workflow Linux.

## 3. Validação

- [ ] 3.1 Formatar arquivos com Prettier e confirmar `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E) e confirmar que nenhum E2E falha; diagnosticar com `npm run test:e2e:verbose`.
- [ ] 3.3 Validar OpenSpec com `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0 e revisar diff.
- [ ] 3.4 Verificar orçamentos de distribuição, revisão e evidências de CI do HEAD.

## Evidências e limitações

- Revisão estática do diff: contêiner e posição dos filhos invariantes; faixa e medição continuam condicionais; estilos de rolagem da faixa não se aplicam sem breadcrumb. Sem mudança de props ou dependências.
- Checkout local indisponível (DNS de github.com); tentativa de `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` falhou por DNS do registry.npmjs.org (EAI_AGAIN). A CI remota será a fonte de evidência para os comandos equivalentes; validações não executadas permanecem abertas.
