## Context

Breadcrumb e paginação têm renderização de links própria; preservaremos seus contratos e aparência. O componente geral tem necessidades distintas de texto corrido e tabela.

## Goals / Non-Goals

- Semântica nativa, teclado, atributos de âncora, ref e estilos distribuídos.
- Integração com roteamento do consumidor sem importar Next.js na biblioteca.
- Não substituir links existentes, nem criar comportamento de botão ou estado desabilitado artificial.

## Decisions

- `AdsLink` aceita `href` textual obrigatório, atributos de âncora e `as` opcional (componente que encaminha props e ref a uma âncora). Alternativas: callback de renderização ou classe avulsa; a composição escolhida evita wrappers, duplicação de âncoras e callbacks obrigatórios. Props específicas do roteador podem ser configuradas em adaptador do consumidor.
- O componente não usa estado, efeitos nem diretiva client. Eventos e adaptadores interativos devem respeitar a fronteira Server/Client. O roteador pertence à aplicação.
- CSS de componente fora de layers com seletor `a.ads-link`, sem `!important`, para superar estilos genéricos de âncora. Personalização via `--ads-link-color`, `--ads-link-hover-color`, `--ads-link-visited-color` e `--ads-link-focus-color`. Fallback de texto usa papel primário hover, já tematizado; hover reforça sublinhado; visitado mantém cor padrão salvo override. Foco usa token de foco; maior contraste usa texto e foco semântico; cores forçadas preservam as cores de sistema. Sem animação. Tailwind continua interno e o CSS é compilado pelo pipeline existente.
- Links externos preservam `target`, `rel`, download e comportamento nativo, sem abrir nova aba automaticamente. O consumidor é responsável por rótulos, destinos e contraste de overrides.
- Sem dependência nova; incremento pequeno no bundle. A CI mediu 311486 bytes de JS/CSS distribuído, acima do teto anterior de 310500 bytes. O teto específico de componentes passa a 312000 bytes (+1500), e a medição seguinte revelou 93275 bytes de gzip por arquivo, ajustando somente esse teto para 93500 (+500). O cenário de CSS minificado de componentes mediu 64978 bytes ante 64500; os cenários components-public e masked-input-public compartilham os mesmos arquivos CSS, e admin-public os inclui. Ajuste coordenado de 1000 bytes nesses três tetos de CSS minificado; A medição seguinte confirmou 10808 bytes de CSS gzip ante 10800; ajuste coordenado de 200 bytes nos três tetos de CSS gzip, mantendo os limites de JS dos cenários. Rollback: remover somente exports, CSS, exemplos e documentação adicionados.

## Risks / Trade-offs

- CSS de maior especificidade ou `!important` do consumidor pode vencer; documentar ordem e overrides.
- Navegadores restringem inspeção de `:visited`; validar a regra CSS sem tentar descobrir histórico.
- Testar contraste em superfícies normais e listradas, foco, preferências de acessibilidade, SSR e navegação Next.js. Graphite está em change independente (#360); a PR #361 ainda não foi integrada à base. Usar o papel semântico preserva a compatibilidade prevista, mas validar no navegador após integração.

## Integração e evidências

- A CI do commit `8713282` aprovou os gates de qualidade, distribuição e navegadores após reduzir a especificidade dos seletores genéricos do catálogo com `:where`, preservando o CSS público do link.
- A integração de develop inclui a issue #363, que elevou independentemente o orçamento de components para 312000 bytes e 93500 gzip. Preservamos a margem incremental já validada do AdsLink (+1500 bytes e +500 gzip), resultando em 313500 e 94000; a CI final verifica a composição dos dois incrementos. Não se alteram os demais limites nesta integração.
