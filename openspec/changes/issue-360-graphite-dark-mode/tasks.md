## 1. Fundação e planejamento

- [x] 1.1 Revisar identidade, contrato de tokens, requisitos de acessibilidade e overrides do shell; documentar decisões e riscos.
- [ ] 1.2 Validar change com OpenSpec strict e confirmar ausência de changes conflitantes.

## 2. Implementação

- [x] 2.1 Ajustar exclusivamente tokens semânticos escuros e preservar tema claro, nomes e exports.
- [x] 2.2 Aplicar override da sidebar na Demo, documentar personalização e atualizar CHANGELOG.
- [x] 2.3 Atualizar testes de valores computados e adicionar verificação dos papéis Graphite e contraste.
- [ ] 2.4 Revisar diff, cobertura de estados, compatibilidade e CSS gerado.

## 3. Validação

- [ ] 3.1 Executar geração, testes de tokens, build, lint e tipos; validar consumo Next.js e Storybook.
- [ ] 3.2 Executar E2E, revisar capturas antes/depois nos dois temas e tamanhos e atualizar baselines intencionais via workflow Linux.
- [ ] 3.3 Formatar arquivos, executar `npm run format`, `npm run validate` e `openspec validate --all --strict`; confirmar CI no SHA atual. Para diagnóstico, usar `npm run test:e2e:verbose`.

## Evidências parciais

- Revisão estática dos tokens confirmou que os mapas semânticos claros e de maior contraste claro estão idênticos à base.
- Checagem matemática independente de 84 pares existentes por tema e modo (336 verificações): nenhuma falha; no Graphite padrão, mínimos de 4,72:1 para texto e 3,42:1 para UI. Não equivale a executar a suíte oficial.
- Clone local e instalação do OpenSpec 1.15.0 bloqueados por DNS. O ambiente disponível tem Node 22 e npm 10, abaixo das versões exigidas pelo projeto. Validações oficiais, baselines e revisão visual continuam pendentes.
