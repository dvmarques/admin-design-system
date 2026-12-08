## 1. Contrato público

- [x] 1.1 Implementar e exportar o tipo e o callback opcional com veto anterior ao commit.
- [x] 1.2 Revisar compatibilidade de callbacks, estado controlado/interno, filtros e feedback acessível.

## 2. Testes e exemplos

- [x] 2.1 Cobrir lotes mistos, limites, rejeição total, veto próprio, MIME vazio, cancelamento e bloqueio em testes unitários.
- [x] 2.2 Documentar o contrato no Storybook e no changelog, com exemplo de validação integral.
- [x] 2.3 Demonstrar o consumo do contrato e CSS compilado no Admin Demo e cobrir o fluxo com E2E.

## 3. Verificação

- [x] 3.1 Formatar arquivos com Prettier e executar `npm run format`.
- [x] 3.2 Executar `npm run validate`, incluindo lint, build, tipos, quality e E2E; confirmar acessibilidade, temas, responsividade e consumo. Diagnosticar com `npm run test:verbose` ou `npm run test:e2e:verbose` se necessário.
- [x] 3.3 Executar `openspec validate --all --strict` com o CLI de referência e revisar o diff.
