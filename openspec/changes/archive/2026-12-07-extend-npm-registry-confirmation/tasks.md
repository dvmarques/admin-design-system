## 1. Implementação e testes

- [x] 1.1 Ampliar limites e registrar diagnóstico seguro; preservar validação e idempotência.
- [x] 1.2 Ajustar limite global do job e documentação de recuperação.
- [x] 1.3 Cobrir atraso superior a 150 s, deadline, erros transitórios/permanentes, divergência e retomada parcial sem esperas reais.

## 2. Validação

- [x] 2.1 Executar `npm run test:release` e revisar o diff.
- [x] 2.2 Formatar arquivos alterados com Prettier e executar `npm run format`.
- [x] 2.3 Executar a validação completa de `npm run validate` (inclui lint, build, typecheck, test:quality e test:e2e); confirmar E2E sem falhas.
- [x] 2.4 Executar `openspec validate --all --strict` (CLI 2.2.0 na CI).
