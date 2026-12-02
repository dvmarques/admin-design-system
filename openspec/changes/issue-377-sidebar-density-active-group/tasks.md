## 1. Biblioteca

- [x] 1.1 Adicionar tipos públicos e marcadores internos de collapsedDensity e active, preservando atributos nativos e SSR.
- [ ] 1.2 Implementar densidade desktop recolhida e seleção equivalente nos layouts standard e sidebar-header, mantendo alvos, foco, tokens e scrollbar.
- [x] 1.3 Preservar nome acessível, title, teclado, disclosure e callbacks controlados; não inferir rota nem adicionar aria-current ao grupo.

## 2. Testes e exemplos

- [ ] 2.1 Cobrir props omitidas, valores ativos/inativos, troca de rota, open independente, teclado, nomes acessíveis, SSR e transições desktop/mobile em testes de regressão.
- [ ] 2.2 Adicionar Storybook com exemplos expandidos/recolhidos, grupos ativos/inativos e densidade padrão/compacta.
- [ ] 2.3 Validar consumo público e CSS compilado na Demo Next.js; testar geometria, indicador, alinhamento, alvos e foco em Playwright nos dois layouts, temas e condições de scrollbar.
- [x] 2.4 Atualizar documentação pública e CHANGELOG na seção em andamento, identificando issue #377.

## 3. Validação

- [ ] 3.1 Formatar arquivos alterados com Prettier e executar npm run format.
- [ ] 3.2 Executar npm run validate (inclui lint, build, typecheck e test:quality); executar npm run test:e2e e confirmar ausência de falhas antes do commit. Diagnóstico: npm run test:verbose e npm run test:e2e:verbose.
- [ ] 3.3 Revisar diffs visuais; atualizar snapshots somente se intencionais e revisados pelo workflow Linux update-visual-baselines.yml.
- [ ] 3.4 Executar openspec.cmd validate --all --strict ou npx --yes @fission-ai/openspec@1.15.0 validate --all --strict --no-interactive; revisar consistência dos artefatos e corrigir falhas.
