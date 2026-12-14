## 1. Contrato e implementação

- [x] 1.1 Implementar a prop pública e CSS opt-in sem alterar geometria, sombra ou interação.
- [x] 1.2 Documentar tipos, exemplo, compatibilidade, migração e changelog.

## 2. Demonstração e testes

- [x] 2.1 Adicionar stories de comparação em claro e escuro.
- [x] 2.2 Adicionar teste de consumo Next.js com CSS compilado, geometria, sticky, borda, sombra, interação e forced-colors.

## 3. Validação

- [x] 3.1 Revisar diff, acessibilidade, responsividade e consumidores; executar formatação dos arquivos e `npm run format`.
- [x] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E); confirmar nenhum E2E falhando. Diagnóstico: `npm run test:e2e:verbose` e `npm run test:verbose`. Atualizar snapshots somente se intencionais e revisados pelo workflow Linux.
- [x] 3.3 Executar `openspec validate --all --strict` com a versão 2.2.0 fixada.

Evidências: [CI 49388539881](https://github.com/dvmarques/admin-design-system/actions/runs/49388539881): formatação, lint, tipos, builds, distribuição, testes Node/Vitest e OpenSpec strict aprovados; E2E Chromium 1/2 detectou a translação de hover do botão na comparação de bounding boxes. O teste foi ajustado para medir no mesmo estado visual, sem tolerância geométrica. A validação integral permanece pendente da nova execução.

[CI 49389911083](https://github.com/dvmarques/admin-design-system/actions/runs/49389911083): os oito novos casos de faixa passaram; Chromium 1/2 registrou 316 aprovados e uma falha no teste existente de breadcrumb dinâmico, pois o fallback de Suspense renderizava um segundo header durante a hidratação. O fallback da rota de demonstração foi alterado para `null`, evitando shells concorrentes sem modificar o pacote público ou afrouxar as verificações. Validação integral pendente.

Validação concluída: [CI 49391380814](https://github.com/dvmarques/admin-design-system/actions/runs/49391380814) no commit `b63e98567ed4559c2ac7683baa3f90651453ad06`, com formatação, lint, build, typecheck, qualidade, distribuição, smoke Next.js externo, OpenSpec strict e matriz E2E Chromium (ambos os shards), Firefox e WebKit aprovados. Security Gate e GitHub Pages também aprovados. A validação foi executada pelas etapas equivalentes da CI, não pelo comando agregado local `npm run validate`. Nenhum snapshot foi alterado.
