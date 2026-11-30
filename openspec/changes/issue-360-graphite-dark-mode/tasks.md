## 1. Fundação e planejamento

- [x] 1.1 Revisar identidade, contrato de tokens, requisitos de acessibilidade e overrides do shell; documentar decisões e riscos.
- [x] 1.2 Validar change com OpenSpec strict e confirmar ausência de changes conflitantes.

## 2. Implementação

- [x] 2.1 Ajustar exclusivamente tokens semânticos escuros e preservar tema claro, nomes e exports.
- [x] 2.2 Aplicar override da sidebar na Demo, documentar personalização e atualizar CHANGELOG.
- [x] 2.3 Atualizar testes de valores computados e adicionar verificação dos papéis Graphite e contraste.
- [ ] 2.4 Revisar diff, cobertura de estados, compatibilidade e CSS gerado.

## 3. Validação

- [x] 3.1 Executar geração, testes de tokens, build, lint e tipos; validar consumo Next.js e Storybook.
- [ ] 3.2 Executar E2E, revisar capturas antes/depois nos dois temas e tamanhos e atualizar baselines intencionais via workflow Linux.
- [ ] 3.3 Formatar arquivos, executar `npm run format`, `npm run validate` e `openspec validate --all --strict`; confirmar CI no SHA atual. Para diagnóstico, usar `npm run test:e2e:verbose`.

## Evidências parciais

- Revisão estática dos tokens confirmou que os mapas semânticos claros e de maior contraste claro estão idênticos à base.
- Checagem matemática independente de 84 pares existentes por tema e modo (336 verificações): nenhuma falha; no Graphite padrão, mínimos de 4,72:1 para texto e 3,42:1 para UI. Não equivale a executar a suíte oficial.
- Clone local e instalação do OpenSpec 1.15.0 bloqueados por DNS. O ambiente disponível tem Node 22 e npm 10, abaixo das versões exigidas pelo projeto. Validações oficiais, baselines e revisão visual continuam pendentes.

## CI e correção do shimmer

- CI [46532632473](https://github.com/dvmarques/admin-design-system/actions/runs/46532632473), SHA `df1934b`: OpenSpec strict, formatação, lint, tipos, geração, testes Node e distribuição (Next.js e Storybook) aprovados. Firefox, WebKit, Chromium 2/2, segurança e build Pages também aprovados.
- Vitest: 1610/1611 testes aprovados; a falha do `AdsLoadingText` assumia referências de cor e não aceitava literais. Corrigida a resolução e a mistura escura para 59%, preservando a razão base/pico de 4,22:1 exigida pela #228. O claro permanece em 77%.
- Chromium 1/2: nove divergências de snapshots escuros, sem falha de snapshot claro relatada. Regeneração Linux pelo workflow oficial e revisão das imagens ainda pendentes; nenhuma tolerância foi alterada.
- A nova CI deve revalidar o SHA final após as correções e baselines. A aprovação anterior não substitui essa confirmação.
