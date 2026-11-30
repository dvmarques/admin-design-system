## 1. Fundação e planejamento

- [x] 1.1 Revisar identidade, contrato de tokens, requisitos de acessibilidade e overrides do shell; documentar decisões e riscos.
- [ ] 1.2 Validar change com OpenSpec strict e confirmar ausência de changes conflitantes.

## 2. Implementação

- [ ] 2.1 Ajustar exclusivamente tokens semânticos escuros e preservar tema claro, nomes e exports.
- [ ] 2.2 Aplicar override da sidebar na Demo, documentar personalização e atualizar CHANGELOG.
- [ ] 2.3 Atualizar testes de valores computados e adicionar verificação dos papéis Graphite e contraste.
- [ ] 2.4 Revisar diff, cobertura de estados, compatibilidade e CSS gerado.

## 3. Validação

- [ ] 3.1 Executar geração, testes de tokens, build, lint e tipos; validar consumo Next.js e Storybook.
- [ ] 3.2 Executar E2E, revisar capturas antes/depois nos dois temas e tamanhos e atualizar baselines intencionais via workflow Linux.
- [ ] 3.3 Formatar arquivos, executar `npm run format`, `npm run validate` e `openspec validate --all --strict`; confirmar CI no SHA atual. Para diagnóstico, usar `npm run test:e2e:verbose`.
