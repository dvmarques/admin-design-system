## Contexto

O grid atual segue container queries de 40rem e 64rem. Com três métricas, o consumidor precisa sobrescrever CSS interno.

## Decisões

- Expor `columns?: 1 | 2 | 3 | 4` para configurar o máximo, mantendo a escala pública de spans. Valores omitidos preservam markup, classes e breakpoints. O valor 4 também mantém a escala histórica. O modo auto não é necessário para o aceite e poderia confundir quantidade de filhos React com itens renderizados.
- Usar atributo interno no grid de itens somente quando a prop for informada. CSS opt-in escopado, com uma coluna no estreito, até duas em 40rem, três para a opção 3 em 48rem e até quatro em 64rem. Limitar spans dos filhos diretos a cada capacidade.
- Manter SSR sem APIs do navegador, DOM e foco em ordem natural, sem dense ou order. Nenhuma interação, ARIA ou cor nova; os estados, temas e tokens de gap existentes permanecem.
- O CSS é compilado pelo pipeline atual do admin, sem Tailwind no consumidor. Não adicionar dependências ou novo limite de pacote; medir o bundle nos gates existentes.
- Alternativas: auto-fit alteraria o comportamento omitido e poderia colapsar colunas de painéis; ResizeObserver exigiria cliente e hidratação. Container queries preservam o contrato. Rollback no consumidor: omitir a prop.

## Riscos

Verificar limites reais do container, spans sem colunas implícitas, ordem de foco, CSS compilado em navegador e ausência de regressão nos grids existentes.

## Evidência de CI

A execução 46541395929 aprovou a política de develop, OpenSpec, os quatro jobs Playwright e o smoke de consumo Next.js externo. A formatação do teste novo falhou e foi ajustada. O gate de distribuição mediu 174229 bytes de JS/CSS publicados do admin contra 173300. Como a nova API requer CSS opt-in, ajustar exclusivamente esse limite para 174500 (+1200 bytes, cerca de 0,69%), com margem de 271 bytes sobre a medição. Os demais limites permanecem ativos, sem alteração até nova evidência.

A execução 46547367389 confirmou a formatação e os limites de distribuição de todos os pacotes, incluindo admin (174229 bytes e 47079 gzip). Os cenários JS também passaram; o CSS minificado de admin-public atingiu 106853 bytes contra 106300. Ele inclui o CSS opt-in do grid. Ajustar somente esse limite para 107100 (+800 bytes, cerca de 0,75%), preservando o limite gzip e os demais cenários até evidência de necessidade.

A CI 46547524764 aprovou a distribuição e todos os jobs E2E, além dos testes Node. Vitest aprovou 1616 de 1617 testes; a única falha foi a divergência do snippet Dashboard em relação ao TSX do catálogo. Sincronizar o snippet com a função atual, conforme scripts/catalog-snippets.mjs, sem alterar o exemplo ou relaxar o teste de rastreabilidade.

A CI 46550168026, no SHA a3efc03, aprovou todas as verificações aplicáveis: formatação, lint, builds, tipos, testes Node/Vitest, orçamentos, consumo externo, Chromium/Firefox/WebKit, OpenSpec estrito, Security Gate e Pages. A validação de release não se aplica. As verificações equivalentes a `npm run validate` foram executadas pela CI; o comando agregado local não foi executado devido à restrição de DNS do ambiente. A autorização de conclusão foi recebida em 30/11/2026. O sync incorpora integralmente o único requisito ADDED à spec principal e o archive preserva os quatro artefatos, via árvore Git, pois o CLI local não pôde ser instalado. A CI final deve validar o archive antes do squash.
