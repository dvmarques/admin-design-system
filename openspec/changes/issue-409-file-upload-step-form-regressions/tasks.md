## 1. Planejamento

- [x] 1.1 Revisar issue #409, base develop, changes ativas, contratos e alternativas; classificar Critical.
- [x] 1.2 Validar artefatos OpenSpec da change com CLI strict.

## 2. FileUpload

- [x] 2.1 Adicionar regressão de veto e reset (controlado/não controlado, cancelamento, botão e API, erro externo e callbacks).
- [x] 2.2 Corrigir estado de veto e revisar estaticamente o comportamento.
- [x] 2.3 Executar testes focados e confirmar acessibilidade.

## 3. StepForm

- [x] 3.1 Preservar tipo público anterior e defaults; adicionar teste de labels omitidas/personalizadas em `step-form-revision.test.tsx` (comportamento Vitest; não exercita `tsc` isolado) e compatibilidade de tipos na página demo `apps/admin-demo/app/step-form-revision/page.tsx`.
- [x] 3.2 Implementar fixture Next.js de revisão e teste E2E com CSS distribuído, foco, busy/inert, resultado obsoleto e confirmação após revalidação.
- [x] 3.3 Executar testes focados e typecheck; revisar acessibilidade e comportamento.

## 4. Documentação e validação

- [x] 4.1 Atualizar documentação, exemplos Storybook existentes e CHANGELOG conforme impacto público; revisar diff e specs.
- [x] 4.2 Executar formatação, lint, build, tipos, quality, distribuição e consumo externo via npm run validate.
- [x] 4.3 Executar npm run test:e2e e validar os navegadores aplicáveis sem falhas; revisar snapshots somente se mudança visual intencional.
- [x] 4.4 Executar openspec validate --all --strict com versão fixada e confirmar evidências de validação final.

## Evidências e pendências

Validação remota no HEAD `4a18e08`: [CI 48052819303](https://github.com/dvmarques/admin-design-system/actions/runs/48052819303) (success), [Security Gate 48052819243](https://github.com/dvmarques/admin-design-system/actions/runs/48052819243) (success) e [Pages 48052819229](https://github.com/dvmarques/admin-design-system/actions/runs/48052819229) (success). Run anterior da revisão: [48047170165](https://github.com/dvmarques/admin-design-system/actions/runs/48047170165).
