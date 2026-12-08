## 1. Implementação

- [x] 1.1 Corrigir o contraste do controle lateral e implementar overrides públicos, preservando teclado, foco, ARIA e geometria.
- [x] 1.2 Implementar personalização nativa independente das barras desktop e fallback de alto contraste.
- [x] 1.3 Atualizar documentação de integração, Storybook e changelog público, incluindo limites nativos e contraste.

## 2. Regressão

- [x] 2.1 Adicionar regressões E2E de temas, fundos personalizados, estados expandido/recolhido, hover, teclado e foco.
- [x] 2.2 Adicionar regressões de rolagem simultânea, overrides independentes, alto contraste e navegadores suportados.
- [x] 2.3 Validar consumo Next.js, mobile, acessibilidade e diferenças visuais; atualizar snapshots somente se intencionais e revisados pelo workflow Linux oficial.

## 3. Validação

- [x] 3.1 Formatar arquivos com Prettier e confirmar `npm run format`.
- [x] 3.2 Executar `npm run validate` (lint, build, tipos, quality, E2E) e confirmar que nenhum E2E falha; diagnosticar com `npm run test:e2e:verbose`.
- [x] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.

## Evidências e limitações

- Implementação e regressões adicionadas nos commits `936f370` e `fa98c35`; revisão estática de CSS, documentação e escopo realizada.
- Checkout local indisponível (DNS do GitHub); a execução de format, lint, build, tipos, quality, E2E e OpenSpec não foi confirmada localmente. A PR Ready solicitada permite executar a CI; não equivale a aprovação. Tasks de validação permanecem abertas até evidência real.

- CI inicial #48154651117: política develop e OpenSpec 2.2.0 strict aprovados; builds dos pacotes, Storybook e Demo aprovados. Formatação E2E e orçamento de distribuição falharam; ajuste localizado no próximo commit, revalidação pendente.

- CI final de implementação [#48156306982](https://github.com/dvmarques/admin-design-system/actions/runs/48156306982), SHA `0aa244f`: todos os jobs obrigatórios aprovados. `npm run format`, lint, builds, typecheck, testes Node, release, CI e Vitest (1721 testes), saída Storybook, peers opcionais, inspeção de pacotes, smoke de tarballs em Next.js externo e OpenSpec strict aprovados. Validação equivalente a `npm run validate` executada de forma distribuída na CI, não pelo comando agregado local.
- Matriz E2E aprovada nos dois shards Chromium (313 + 299 testes), Firefox e WebKit, incluindo smoke mobile, regressões de acessibilidade e comparação com snapshots Chromium/Linux existentes. Nenhum snapshot atualizado. Forced-colors emulado apenas no Chromium; os demais navegadores têm skip previsto nesse caso.
- Security Gate [#48156306906](https://github.com/dvmarques/admin-design-system/actions/runs/48156306906) e GitHub Pages [#48156306939](https://github.com/dvmarques/admin-design-system/actions/runs/48156306939) aprovados no mesmo SHA.
- Validação automatizada concluída. A revisão humana da aparência nativa e da área física de arraste em navegador/SO com interface gráfica não foi realizada; permanece como ressalva de aceite manual, sem afirmar que a CI comprova essa inspeção. Archive/sync e squash não realizados.
