## 1. Implementação

- [x] 1.1 Corrigir a superfície no CSS distribuído, sem alterar geometria, DOM ou APIs.
- [x] 1.2 Atualizar exemplo visual Storybook e changelog público.

## 2. Regressão

- [x] 2.1 Adicionar E2E de continuidade da superfície, temas, override, estados expandido/recolhido, footer opcional e conteúdo curto/longo.
- [ ] 2.2 Verificar layout standard, mobile, acessibilidade, rolagem independente e consumo Next.js; revisar diferenças visuais e atualizar snapshots apenas se intencionais pelo workflow Linux oficial.

## 3. Validação

- [ ] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E) e confirmar que nenhum E2E falha; usar `npm run test:e2e:verbose` para diagnóstico.
- [ ] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.

A implementação, exemplo e teste foram revisados estaticamente no diff. A execução do teste, a validação visual e as verificações locais permanecem pendentes.

Evidência de implementação: regra CSS localizada revisada no diff da PR #391; a validação funcional permanece nas tarefas 2.2 e 3. A CI e o GitHub Pages da revisão `474f6e0` terminaram com `startup_failure` (runs 47901083833 e 47900787217). Não há comprovação de E2E verde.
