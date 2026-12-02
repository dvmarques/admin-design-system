## 1. Biblioteca

- [x] 1.1 Adicionar tipos públicos e marcadores internos de collapsedDensity e active, preservando atributos nativos e SSR.
- [x] 1.2 Implementar densidade desktop recolhida e seleção equivalente nos layouts standard e sidebar-header, mantendo alvos, foco, tokens e scrollbar.
- [x] 1.3 Preservar nome acessível, title, teclado, disclosure e callbacks controlados; não inferir rota nem adicionar aria-current ao grupo.

## 2. Testes e exemplos

- [x] 2.1 Cobrir props omitidas, valores ativos/inativos, troca de rota, open independente, teclado, nomes acessíveis, SSR e transições desktop/mobile em testes de regressão.
- [x] 2.2 Adicionar Storybook com exemplos expandidos/recolhidos, grupos ativos/inativos e densidade padrão/compacta.
- [x] 2.3 Validar consumo público e CSS compilado na Demo Next.js; testar geometria, indicador, alinhamento, alvos e foco em Playwright nos dois layouts, temas e condições de scrollbar.
- [x] 2.4 Atualizar documentação pública e CHANGELOG na seção em andamento, identificando issue #377.

## 3. Validação

- [x] 3.1 Formatar arquivos alterados com Prettier e executar npm run format.
- [x] 3.2 Executar npm run validate (inclui lint, build, typecheck e test:quality); executar npm run test:e2e e confirmar ausência de falhas antes do commit. Diagnóstico: npm run test:verbose e npm run test:e2e:verbose.
- [x] 3.3 Revisar diffs visuais; atualizar snapshots somente se intencionais e revisados pelo workflow Linux update-visual-baselines.yml.
- [x] 3.4 Executar openspec.cmd validate --all --strict ou npx --yes @fission-ai/openspec@1.15.0 validate --all --strict --no-interactive; revisar consistência dos artefatos e corrigir falhas.

## Evidências e pendências

- [CI 46977432333](https://github.com/dvmarques/admin-design-system/actions/runs/46977432333), commit `e3e1020`: formatação, lint, build dos pacotes e apps, typecheck, testes Node e Vitest, inspeção de pacotes, peers opcionais, testes de saída e matriz E2E passaram. A tarefa 3.2 considera as etapas equivalentes executadas separadamente na CI, não uma execução local do comando agregado.
- 2.3: workflow [46981374904](https://github.com/dvmarques/admin-design-system/actions/runs/46981374904) passou duas vezes com 587 testes Chromium, incluindo comparação direta entre grupo e link nos dois layouts, temas e larguras de scrollbar.
- 3.3: workflow [46984171788](https://github.com/dvmarques/admin-design-system/actions/runs/46984171788) regenerou os quatro PNGs no commit `f6b01ca`; 587 testes Chromium passaram em cada uma das duas execuções. Imagens revisadas: marcador de lista removido, ícones alinhados e destaque com indicador lateral nos dois layouts e temas.
- 3.4: validação estrita via CLI OpenSpec 1.15.0 confirmada no job Política de develop da CI 46977432333 (commit `e3e1020`).
