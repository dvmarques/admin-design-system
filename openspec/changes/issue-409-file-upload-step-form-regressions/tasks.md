## 1. Planejamento

- [x] 1.1 Revisar issue #409, base develop, changes ativas, contratos e alternativas; classificar Critical.
- [ ] 1.2 Validar artefatos OpenSpec da change com CLI strict.

## 2. FileUpload

- [x] 2.1 Adicionar regressão de veto e reset (controlado/não controlado, cancelamento, botão e API, erro externo e callbacks).
- [x] 2.2 Corrigir estado de veto e revisar estaticamente o comportamento.
- [ ] 2.3 Executar testes focados e confirmar acessibilidade.

## 3. StepForm

- [x] 3.1 Preservar tipo público anterior e defaults; adicionar teste de tipos e de labels omitidas/personalizadas.
- [x] 3.2 Implementar fixture Next.js de revisão e teste E2E com CSS distribuído, foco, busy/inert, resultado obsoleto e confirmação após revalidação.
- [ ] 3.3 Executar testes focados e typecheck; revisar acessibilidade e comportamento.

## 4. Documentação e validação

- [x] 4.1 Atualizar documentação, exemplos Storybook existentes e CHANGELOG conforme impacto público; revisar diff e specs.
- [ ] 4.2 Executar formatação, lint, build, tipos, quality, distribuição e consumo externo via npm run validate.
- [ ] 4.3 Executar npm run test:e2e e validar os navegadores aplicáveis sem falhas; revisar snapshots somente se mudança visual intencional.
- [ ] 4.4 Executar openspec validate --all --strict com versão fixada e confirmar evidências de validação final.

## Evidências e pendências

Implementação e revisão estática registradas no commit `01e8615` e no follow-up de revisão. Testes escritos, não executados: ambiente sem resolução DNS para GitHub, sem checkout/dependências e OpenSpec 2.2.0 ausente do cache npm. Tarefas de execução permanecem abertas; não arquivar nem marcar Ready antes da validação local exigida.
