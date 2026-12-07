## 1. Implementação

- [x] 1.1 Corrigir a superfície no CSS distribuído, sem alterar geometria, DOM ou APIs.
- [x] 1.2 Atualizar exemplo visual Storybook e changelog público.

## 2. Regressão

- [x] 2.1 Adicionar E2E de continuidade da superfície, temas, override, estados expandido/recolhido, footer opcional e conteúdo curto/longo.
- [x] 2.2 Verificar layout standard, mobile, acessibilidade, rolagem independente e consumo Next.js; revisar diferenças visuais e atualizar snapshots apenas se intencionais pelo workflow Linux oficial.

## 3. Validação

- [x] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [x] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E) e confirmar que nenhum E2E falha; usar `npm run test:e2e:verbose` para diagnóstico.
- [x] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.

## Evidências

- Revisão `9d2e155`: [CI #1994](https://github.com/dvmarques/admin-design-system/actions/runs/47920683140), [Security Gate #782](https://github.com/dvmarques/admin-design-system/actions/runs/47920683096) e [Pages #1323](https://github.com/dvmarques/admin-design-system/actions/runs/47920683152) concluídos com sucesso. Os jobs de qualidade e distribuição executaram formatação, lint, builds, tipos, testes Node e Vitest com cobertura, validações de distribuição e os equivalentes de `npm run validate`; o comando agregado não foi executado localmente. A matriz E2E executou Chromium (310 + 289 testes aprovados), Firefox e WebKit, com smoke de tarballs em Next.js externo. OpenSpec 2.2.0 strict aprovado. O diff foi revisado estaticamente.
- Task 2.2: testes de shell standard e mobile, foco/teclado, landmarks, rolagem independente e regressão visual aprovados na CI #1994; smoke de consumo Next.js externo aprovado. Os snapshots existentes passaram sem necessidade de regeneração, e o diff de CSS foi revisado estaticamente. Não houve inspeção visual manual direta neste ambiente; permanece como verificação complementar de revisão humana.
- As falhas anteriores de inicialização, formatação e auditoria foram superadas na revisão acima. A atualização deste registro gera novo SHA; conferir CI novamente antes da integração.
