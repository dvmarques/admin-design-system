## 1. Implementação

- [x] 1.1 Corrigir o contraste do controle lateral e implementar overrides públicos, preservando teclado, foco, ARIA e geometria.
- [x] 1.2 Implementar personalização nativa independente das barras desktop e fallback de alto contraste.
- [x] 1.3 Atualizar documentação de integração, Storybook e changelog público, incluindo limites nativos e contraste.
- [x] 1.4 Herdar o `scrollbar-color` do ancestral quando não há token (fallback `inherit`), registrar no CHANGELOG e em `docs/integration.md` a mudança do visual padrão do botão e como recuperá-lo, e explicar `--ads-sidebar-scrollbar-width` (público) e `--ads-sidebar-scrollbar-size` (interno).

## 2. Regressão

- [x] 2.1 Adicionar regressões E2E de temas, fundos personalizados, estados expandido/recolhido, hover, teclado e foco.
- [x] 2.2 Adicionar regressões de rolagem simultânea, overrides independentes, alto contraste e navegadores suportados.
- [x] 2.3 Validar consumo Next.js, mobile, acessibilidade e diferenças visuais; atualizar snapshots somente se intencionais e revisados pelo workflow Linux oficial.
- [x] 2.4 Cobrir em E2E a herança sem token e a prevalência do token, a receita de recuperação do botão e a largura `thin` com a sidebar recolhida, com asserções determinísticas (valor de referência do mesmo navegador, sem detecção condicional).

## 3. Validação

- [x] 3.1 Formatar arquivos com Prettier e confirmar `npm run format`.
- [x] 3.2 Executar `npm run validate` (lint, build, tipos, quality, E2E) e confirmar que nenhum E2E falha; diagnosticar com `npm run test:e2e:verbose`.
- [x] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.
- [x] 3.4 Conferir com `npm run inspect:packages` os orçamentos de distribuição sem aumentar nenhum limite.
- [x] 3.5 Obter a aprovação da revisão de código da PR (segunda rodada, sem Bloqueante e com todos os itens resolvidos).

## Evidências e limitações

- Validação local (Windows, Node 24.23.0): `npm run format`, lint, `build`, typecheck, testes Node dos pacotes (67), release (86), saída do Storybook e inspeção de pacotes aprovados; OpenSpec strict aprovado. Vitest: 1720 de 1721 na execução completa com `--testTimeout=30000`; o teste de `AdsMultiSelect` (reset de `required`) fora do escopo oscila sob carga e passa isolado. Os 2 testes de symlink de `test:ci` e `check:agent-skills` não executam no Windows sem permissão de symlink (EPERM) e ficam a cargo da CI.
- E2E local no Chromium dos specs de shell, sidebar, smoke e demo (71 testes, sem comparar snapshots Linux) e do `admin-shell-scrollbar` em Chromium, Firefox e WebKit (16 aprovados, 2 skips previstos de forced-colors fora do Chromium).
- Orçamento (`inspect:packages`): dist do admin 367467 → 367479 bytes (teto 367510), CSS do cenário 110017 → 110029 bytes (teto 110100) e gzip do CSS 17026 → 17030 bytes (teto 17100); nenhum limite alterado.
- A CI do PR (validate, matriz E2E, Security Gate) é a evidência de aceite do HEAD final, inclusive snapshots Chromium/Linux e smoke de tarballs.
- A revisão humana da aparência nativa e da área física de arraste em navegador/SO com interface gráfica não foi realizada; permanece como ressalva de aceite manual.
