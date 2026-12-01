## 1. Fundação e planejamento

- [x] 1.1 Revisar identidade, contrato de tokens, requisitos de acessibilidade e overrides do shell; documentar decisões e riscos.
- [x] 1.2 Validar change com OpenSpec strict e confirmar ausência de changes conflitantes.

## 2. Implementação

- [x] 2.1 Ajustar tokens semânticos escuros e adicionar papéis de ação, preservando cores existentes do tema claro.
- [x] 2.2 Usar a sidebar padrão na Demo, documentar personalização e atualizar CHANGELOG.
- [x] 2.3 Atualizar testes de valores computados e adicionar verificação dos papéis Graphite e contraste.
- [x] 2.4 Revisar diff, cobertura de estados, compatibilidade e CSS gerado.

## 3. Validação

- [x] 3.1 Executar geração, testes de tokens, build, lint e tipos; validar consumo Next.js e Storybook.
- [x] 3.2 Executar E2E, revisar capturas antes/depois nos dois temas e tamanhos e atualizar baselines intencionais via workflow Linux.
- [x] 3.3 Formatar arquivos, executar `npm run format`, `npm run validate` e `openspec validate --all --strict`; confirmar CI no SHA atual. Para diagnóstico, usar `npm run test:e2e:verbose`.

## Ajuste da paleta após avaliação visual

- [x] 4.1 Separar os papéis de ação primária, atualizar sucesso e erro e documentar personalização.
- [x] 4.2 Validar contrastes, testes, distribuição e consumo em uma aplicação administrativa; revisar links e badges.
- [x] 4.3 Revalidar testes visuais e gates finais; atualizar baselines somente pelo fluxo Linux após revisão.
- [x] 4.4 Validar visualmente a Demo com cabeçalho e sidebar na mesma superfície padrão, sem override.
- [x] 4.5 Validar fallbacks e overrides independentes do shell e atualizar as specs afetadas.

## Evidências parciais

- CI Linux [46555101344](https://github.com/dvmarques/admin-design-system/actions/runs/46555101344), SHA `3509f476`, passou em qualidade, distribuição, segurança e navegadores. Baselines gerados e revalidados em [46550754519](https://github.com/dvmarques/admin-design-system/actions/runs/46550754519); a alteração clara atualiza o contador de tokens.
- `npm run validate` foi executado no Windows: etapas até E2E passaram, mas faltavam baselines locais de Windows e dois testes WebKit passaram na repetição isolada. A execução Linux da CI passou integralmente.

- Após integração de `develop`, cenário CSS comprimido: 16.144 bytes; orçamento ajustado para 16.200 bytes com autorização explícita.

- Visual da paleta e da Demo aprovado; navegador confirmou cabeçalho e sidebar em `#2b2d31` e overrides independentes. Links gerais seguem na issue #365.
- Tokens, distribuição e componentes afetados validados; gerador consolidou declarações iguais sem alterar limites de tamanho.

- Após o ajuste de cores: 1.611 testes unitários passaram; build, lint, tipos, Storybook e contrastes passaram. A suíte completa foi interrompida para remover o override da Demo; a validação visual atual e o E2E ainda precisam ser concluídos.

- Revisão estática dos tokens confirmou que os mapas semânticos claros e de maior contraste claro estão idênticos à base.
- Checagem matemática independente de 84 pares existentes por tema e modo (336 verificações): nenhuma falha; no Graphite padrão, mínimos de 4,72:1 para texto e 3,42:1 para UI. Não equivale a executar a suíte oficial.
- Clone local e instalação do OpenSpec 1.15.0 bloqueados por DNS. O ambiente disponível tem Node 22 e npm 10, abaixo das versões exigidas pelo projeto. Validações oficiais, baselines e revisão visual continuam pendentes.

## CI e correção do shimmer

- CI [46532632473](https://github.com/dvmarques/admin-design-system/actions/runs/46532632473), SHA `df1934b`: OpenSpec strict, formatação, lint, tipos, geração, testes Node e distribuição (Next.js e Storybook) aprovados. Firefox, WebKit, Chromium 2/2, segurança e build Pages também aprovados.
- Vitest: 1610/1611 testes aprovados; a falha do `AdsLoadingText` assumia referências de cor e não aceitava literais. Corrigida a resolução e a mistura escura para 59%, preservando a razão base/pico de 4,22:1 exigida pela #228. O claro permanece em 77%.
- Chromium 1/2: nove divergências de snapshots escuros, sem falha de snapshot claro relatada. Regeneração Linux pelo workflow oficial e revisão das imagens ainda pendentes; nenhuma tolerância foi alterada.
- A nova CI deve revalidar o SHA final após as correções e baselines. A aprovação anterior não substitui essa confirmação.

## Regeneração e revisão visual

- [CI 46533948404](https://github.com/dvmarques/admin-design-system/actions/runs/46533948404), SHA `d54d2a6`: qualidade rápida (incluindo Vitest), distribuição, OpenSpec, Firefox, WebKit e Chromium 2/2 aprovados; Chromium 1/2 falhou nos baselines anteriores. Security Gate e build Pages também aprovados.
- [Commit de baselines Linux](https://github.com/dvmarques/admin-design-system/commit/155d4e195b664949464818c744f9a15b64011c35): 11 PNGs escuros modificados, nenhum claro. O workflow oficial verifica Chromium sem atualização antes de efetuar o commit; o commit confirma a etapa de escrita, mas o log da execução manual não está acessível pelo conector.
- Comparação visual dos 11 pares de imagens antes/depois: dashboard, clientes, formulário, catálogo, preferências, shell recolhido, móvel e rolado, alertas compact/callout e exibição de dados. Alterações cromáticas coerentes, sem regressão de geometria perceptível introduzida nos exemplos. Baseline claro do dashboard conferido por SHA idêntico. Aceite visual humano continua necessário.
- CI do SHA `155d4e1` com `action_required`, sem jobs executados; a validação final continua pendente (3.3). Não arquivar nem integrar até confirmar os gates e a aprovação humana.
