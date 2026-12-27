## 1. Migração

- [x] 1.1 Migrar os nove componentes públicos e os dois internos para ref como prop, sem `forwardRef` restante nos pacotes.
- [x] 1.2 Atualizar o snapshot da API pública com `npm run update:api` e revisar o diff.

## 2. Testes

- [x] 2.1 Adicionar regressões de ref onde faltava cobertura (botão, input e multi-select) e migrar o dublê de roteador do `AdsLink`.

## 3. Validação

- [x] 3.1 Formatar os arquivos alterados e confirmar `npm run format`.
- [x] 3.2 Executar lint, typecheck, testes unitários, cobertura, build, `verify:distribution`, `check:deadcode` e `test:ci`; E2E fica para a CI.
- [x] 3.3 Executar `openspec validate --all --strict` com a versão 2.2.0 fixada.
