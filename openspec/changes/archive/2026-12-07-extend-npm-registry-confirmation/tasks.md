## 1. Implementação e testes

- [x] Ampliar limites e registrar diagnóstico seguro; preservar validação e idempotência.
- [x] Ajustar limite global do job e documentação de recuperação.
- [x] Cobrir atraso superior a 150 s, deadline, erros transitórios/permanentes, divergência e retomada parcial sem esperas reais.

## 2. Validação

- [x] Executar npm run test:release e revisar o diff.
- [x] Formatar arquivos alterados com Prettier e executar npm run format.
- [x] Executar a validação completa de npm run validate (inclui lint, build, typecheck, test:quality e test:e2e); confirmar E2E sem falhas.
- [x] Executar openspec validate --all --strict (CLI 2.2.0 na CI).

## Evidências

- [CI do SHA 2b3bc8a](https://github.com/dvmarques/admin-design-system/actions/runs/47953147749): format, lint, build dos seis workspaces, test:output, verify:optional-peer, typecheck, testes Node/Vitest com cobertura, test:ci, test:release (80 aprovados), skills, geração de tokens e OpenSpec estrito aprovados. Matriz E2E completa (Chromium 1/2 e 2/2, Firefox e WebKit) e gate integral aprovados.
- Validação completa comprovada pelas etapas equivalentes da CI; o comando agregado npm run validate não foi executado literalmente no ambiente local. A formatação foi ajustada em commits e confirmada pelo Prettier na CI.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47953147828) e [build Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47953147628) aprovados. Job específico de validação de release não aplicável a esta PR para develop.
