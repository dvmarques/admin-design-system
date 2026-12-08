## 1. Implementação e testes

- [x] 1.1 Ampliar limites e registrar diagnóstico seguro; preservar validação e idempotência.
- [x] 1.2 Ajustar limite global do job e documentação de recuperação.
- [x] 1.3 Cobrir atraso superior a 150 s, deadline, erros transitórios/permanentes, divergência e retomada parcial sem esperas reais.

## 2. Validação

- [x] 2.1 Executar `npm run test:release` e revisar o diff.
- [x] 2.2 Formatar arquivos alterados com Prettier e executar `npm run format`.
- [x] 2.3 Executar a validação completa de `npm run validate` (inclui lint, build, typecheck, test:quality e test:e2e); confirmar E2E sem falhas.
- [x] 2.4 Executar `openspec validate --all --strict` (CLI 2.2.0 na CI).

## Evidências

- [CI do SHA 2b3bc8a](https://github.com/dvmarques/admin-design-system/actions/runs/47953147749): format, lint, build dos seis workspaces, test:output, verify:optional-peer, typecheck, testes Node/Vitest com cobertura, test:ci, test:release (80 aprovados), skills, geração de tokens e OpenSpec estrito aprovados. Matriz E2E completa (Chromium 1/2 e 2/2, Firefox e WebKit) e gate integral aprovados.
- Validação completa comprovada pelas etapas equivalentes da CI; o comando agregado `npm run validate` não foi executado literalmente no ambiente que redigiu este registro. A formatação foi ajustada em commits e confirmada pelo Prettier na CI.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47953147828) e [build Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47953147628) aprovados. Job específico de validação de release não aplicável a esta PR para develop.
