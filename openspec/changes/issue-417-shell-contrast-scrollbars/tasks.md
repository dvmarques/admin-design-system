## 1. Implementação

- [ ] 1.1 Corrigir o contraste do controle lateral e implementar overrides públicos, preservando teclado, foco, ARIA e geometria.
- [ ] 1.2 Implementar personalização nativa independente das barras desktop e fallback de alto contraste.
- [ ] 1.3 Atualizar documentação de integração, Storybook e changelog público, incluindo limites nativos e contraste.

## 2. Regressão

- [ ] 2.1 Adicionar regressões E2E de temas, fundos personalizados, estados expandido/recolhido, hover, teclado e foco.
- [ ] 2.2 Adicionar regressões de rolagem simultânea, overrides independentes, alto contraste e navegadores suportados.
- [ ] 2.3 Validar consumo Next.js, mobile, acessibilidade e diferenças visuais; atualizar snapshots somente se intencionais e revisados pelo workflow Linux oficial.

## 3. Validação

- [ ] 3.1 Formatar arquivos com Prettier e confirmar `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, quality, E2E) e confirmar que nenhum E2E falha; diagnosticar com `npm run test:e2e:verbose`.
- [ ] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.
