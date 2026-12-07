## 1. Contrato público

- [ ] Implementar e exportar o tipo e o callback opcional com veto anterior ao commit.
- [ ] Revisar compatibilidade de callbacks, estado controlado/interno, filtros e feedback acessível.

## 2. Testes e exemplos

- [ ] Cobrir lotes mistos, limites, rejeição total, veto próprio, MIME vazio, cancelamento e bloqueio em testes unitários.
- [ ] Documentar o contrato no Storybook e no changelog, com exemplo de validação integral.
- [ ] Demonstrar o consumo do contrato e CSS compilado no Admin Demo e cobrir o fluxo com E2E.

## 3. Verificação

- [ ] Formatar arquivos com Prettier e executar `npm run format`.
- [ ] Executar `npm run validate`, incluindo lint, build, tipos, quality e E2E; confirmar acessibilidade, temas, responsividade e consumo. Diagnosticar com `npm run test:verbose` ou `npm run test:e2e:verbose` se necessário.
- [ ] Executar `openspec validate --all --strict` com o CLI de referência e revisar o diff.
