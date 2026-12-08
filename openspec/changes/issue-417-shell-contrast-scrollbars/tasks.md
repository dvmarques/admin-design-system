## 1. Implementação

- [x] 1.1 Corrigir o contraste do controle lateral e implementar overrides públicos, preservando teclado, foco, ARIA e geometria.
- [x] 1.2 Implementar personalização nativa independente das barras desktop e fallback de alto contraste.
- [x] 1.3 Atualizar documentação de integração, Storybook e changelog público, incluindo limites nativos e contraste.

## 2. Regressão

- [x] 2.1 Adicionar regressões E2E de temas, fundos personalizados, estados expandido/recolhido, hover, teclado e foco.
- [x] 2.2 Adicionar regressões de rolagem simultânea, overrides independentes, alto contraste e navegadores suportados.
- [ ] 2.3 Validar consumo Next.js, mobile, acessibilidade e diferenças visuais; atualizar snapshots somente se intencionais e revisados pelo workflow Linux oficial.

## 3. Validação

- [ ] 3.1 Formatar arquivos com Prettier e confirmar `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, quality, E2E) e confirmar que nenhum E2E falha; diagnosticar com `npm run test:e2e:verbose`.
- [x] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.

## Evidências e pendências

- Implementação e regressões adicionadas nos commits `936f370` e `fa98c35`; revisão estática de CSS, documentação e escopo realizada.
- Checkout local indisponível (DNS do GitHub); a execução de format, lint, build, tipos, quality, E2E e OpenSpec não foi confirmada localmente. A PR Ready solicitada permite executar a CI; não equivale a aprovação. Tasks de validação permanecem abertas até evidência real.

- CI inicial #48154651117: política develop e OpenSpec 2.2.0 strict aprovados; builds dos pacotes, Storybook e Demo aprovados. Formatação E2E e orçamento de distribuição falharam; ajuste localizado no próximo commit, revalidação pendente.
