## 1. Implementação e testes

- [ ] Ampliar limites e registrar diagnóstico seguro; preservar validação e idempotência.
- [ ] Ajustar limite global do job e documentação de recuperação.
- [ ] Cobrir atraso superior a 150 s, deadline, erros transitórios/permanentes, divergência e retomada parcial sem esperas reais.

## 2. Validação

- [ ] Executar npm run test:release e revisar o diff.
- [ ] Formatar arquivos alterados com Prettier e executar npm run format.
- [ ] Executar npm run validate (inclui lint, build, typecheck, test:quality e test:e2e); confirmar E2E sem falhas.
- [ ] Executar openspec validate --all --strict (CLI 2.2.0 na CI).
