# Medição de distribuição e tráfego de navegador

Execute `npm run build` e `npm run inspect:packages`. A inspeção mantém dois orçamentos independentes por pacote:

- **Distribuição**: todos os arquivos em `dist/`, incluindo mapas e declarações, com tolerância de 10% sobre `docs/bundle-baseline.json`.
- **JS/CSS publicados**: somente arquivos `.js`, `.mjs` e `.css` de `dist/`; exclui `.map` e `.d.ts`. O gzip soma cada arquivo compactado separadamente (nível 9), sem simular o carregamento de todos os arquivos.

Os limites de JS/CSS em `docs/browser-budget.json` foram calibrados a partir de um build limpo, com folga de cerca de 10% arredondada para cima. Quando a medição fica a poucas centenas de bytes do teto (por exemplo, após correções pequenas em JS publicado), aumente o limite apenas o necessário para cobrir o valor medido mais uma folga absoluta mínima de cerca de 200 B (arredondando dezenas/centenas), nunca para “ganhar margem” sem medição no SHA da PR. Registre na PR o delta observado em `inspect:packages`, o limite anterior e o novo. Medições históricas de referência (não substituem uma execução no commit atual; consulte o histórico em [bundle-baseline.md](bundle-baseline.md)): tokens 18632 B (3187 gzip), components 170367 B (51649 gzip), admin 108057 B (31647 gzip). Não representam desempenho de aplicações consumidoras.

Essas métricas **não representam tamanho minificado de uma aplicação nem bytes realmente carregados**: dependências externas, tree shaking, divisão de chunks, cache e imports do consumidor alteram os resultados. O CSS publicado é compilado; o JavaScript publicado não é necessariamente minificado.

## Peer opcional e rede

`npm run verify:optional-peer` (parte de `npm run validate` e da CI) empacota `@dvmarques/admin-ds-components` e instala um consumidor temporário a partir do registro npm: **`npm run validate` agora exige acesso à rede** por esse passo. A resolução é determinística: dependências diretas e o fecho transitivo de React, `@types/*` e `react-imask` são fixados em versões exatas do `package-lock.json` do workspace (`overrides`), com `--ignore-scripts` e sem credenciais. Os valores de bundle medidos na CI (Node 24, npm 11.19.1) coincidiram byte a byte com a medição local em Node 22 no SHA `c54ff7c` (verificado nos logs da CI). Sobre a base combinada com a `develop` (#252): dist 589318 B, JS/CSS 258461 B, gzip 78337 B (base com #252, #254 e #253).

## Atualização de limites

Após executar um build limpo, registre os valores impressos pelo script, revise o diff dos dois arquivos JSON e explique na PR qualquer aumento. Nunca aumente limites apenas para silenciar falhas. Os cenários em `scripts/scenarios/` usam imports públicos e esbuild com minificação e tree shaking, externalizando React e React DOM. Os limites em `docs/scenario-budget.json` foram calibrados com a mesma folga de cerca de 10%. Medições históricas de referência (minificado / gzip; não são valores atuais): tokens-public 3431 / 1135 B, components-public 27589 / 10225 B, admin-public 63592 / 21653 B. O cenário `masked-input-public` mede o subpath opcional `@dvmarques/admin-ds-components/masked-input` com o motor de máscara embutido (React externo); `components-public` deve permanecer sem `imask`, o que `scripts/masked-input-distribution.test.mjs` e `verify-package` verificam. Cada cenário mede também o CSS público correspondente (tokens; tokens e components; tokens, components e admin), minificado e com gzip do conjunto, com limites `cssBytes` e `cssGzipBytes` calibrados da mesma forma (referências: 12981/1724, 49774/8098 e 69621/11131 B). Os cenários não incluem carregamento de chunks dinâmicos nem todos os padrões de consumo. Revise e justifique qualquer aumento de orçamento na PR.

## Testes de integração

`scripts/quality-budget.test.mjs` executa `inspect:packages` de verdade, com `INSPECT_BUDGET_DIR` apontando para cópias dos orçamentos em que um limite é reduzido, e exige falha identificando pacote ou cenário e métrica. Os testes são ignorados quando `dist/` ainda não foi gerado; execute `npm run build` antes.

## Proveniência e interpretação

Os números de referência deste guia registram calibrações anteriores dos orçamentos, **não** uma leitura atual do repositório. Antes de comparar resultados, registre SHA do commit, data, versão do Node e npm, SO/terminações de linha, comandos, estado limpo de `dist/` e versão do toolchain. Registros antigos em Node 22 (quando presentes no histórico) **não** podem ser tratados como medição sob o Node 24 vigente; sem esses metadados a comparação é apenas indicativa. Não foi realizada nova medição nesta revisão documental. A fonte normativa de limites é o trio [bundle-baseline.json](bundle-baseline.json), [browser-budget.json](browser-budget.json) e [scenario-budget.json](scenario-budget.json); alterações desses arquivos precisam de justificativa e validação próprias.

## Issue #318 — comparação reproduzida de bundle (15/11/2026)

Fontes: [CI da develop, SHA 8ff38e1](https://github.com/dvmarques/admin-design-system/actions/runs/43744007350/job/132903194588) e [CI da PR #327, SHA 3087fd7](https://github.com/dvmarques/admin-design-system/actions/runs/43750739423/job/132923973759). Ambos executaram `npm run inspect:packages` após builds em Linux, Node 24.22.2 e npm 11.19.1.

- `components`, `dist` completo: **702.581 → 703.396 B** (**+815 B**).
- `components`, JS/CSS publicados: **304.361 → 305.176 B** (**+815 B**, cerca de **+0,27%**).
- `components`, gzip por arquivo: **91.473 → 91.657 B** (**+184 B**, cerca de **+0,20%**).
- `components-public`, CSS minificado: **61.468 → 62.279 B** (+811 B); CSS gzip: **10.071 → 10.255 B** (+184 B).
- `admin-public`, CSS minificado: **102.064 → 102.875 B** (+811 B); CSS gzip: **15.272 → 15.434 B** (+162 B).
- JavaScript dos cenários permanece idêntico: `components-public` 33.417 B, `admin-public` 71.439 B, sem novos exports JS ou dependências.

**Limites ajustados somente após falhas mensuradas:** JS/CSS publicados de `components`: **305.000 → 305.200 B** (real 305.176 B); `admin-public` CSS gzip: **15.400 → 15.450 B** (real 15.434 B). Todos os demais limites preservados, inclusive o gzip do pacote e CSS dos outros cenários. O limite não é uma medição. A referência histórica da #317 de 304.271 B não equivale à base `develop` reconstruída (304.361 B); o comparativo acima usa o mesmo runner/toolchain.

## Issue #407 — revisão pós-merge #391–#395 (08/12/2026)

Medição de `@dvmarques/admin-ds-components` (JS/CSS publicados, gzip por arquivo) após `npm run build` e `npm run inspect:packages`, Linux, Node 24.22.1, npm 11.19.1.

| Referência                       | SHA        | JS/CSS publicados (B) | Gzip por arquivo (B) |
| -------------------------------- | ---------- | --------------------: | -------------------: |
| Base `develop`                   | `0237c33e` |               315 376 |               94 208 |
| PR #401 (HEAD final pós-revisão) | `22f9d78`  |               316 013 |               94 410 |
| **Delta** (`develop` → PR #401)  |            |              **+637** |             **+202** |

Limites em `docs/browser-budget.json` para o pacote: **315 800 → 316 400 B** e **94 400 → 94 640 B** gzip (calibrados na rodada 2; medição final **316 013 / 94 410 B** permanece abaixo dos tetos). Conferir o mesmo par na CI do HEAD da PR #401 no job `inspect:packages`.

## Issue #398 — reset nativo pós-merge develop (08/12/2026)

Medição de `@dvmarques/admin-ds-components` (JS/CSS publicados, gzip por arquivo) após `npm run build` e `npm run inspect:packages`, Linux, Node 24.22.1, npm 11.19.1.

| Referência                              | SHA        | JS/CSS publicados (B) | Gzip por arquivo (B) |
| --------------------------------------- | ---------- | --------------------: | -------------------: |
| Base `develop` (inclui #401 e #404)     | `62956ab1` |               316 400 |               94 640 |
| PR #398 pós-merge e calibração          | `fabfc00`  |               323 072 |               96 429 |
| **Delta** (limites `develop` → medição) |            |            **+6 672** |           **+1 789** |

Cenários que exigiram folga: `components-public` **34 095 B** (limite **34 300 B**); `admin-public` **75 308 B** (limite **75 500 B**). Limites do pacote em `docs/browser-budget.json`: **316 400 → 323 400 B** e **94 640 → 96 700 B** gzip (+200 B mínimos sobre a medição, arredondados). Conferir na CI do HEAD final da PR #403 no job `inspect:packages`.

## Issue #398 — segundo merge develop (#400/#402/#405), 08/12/2026

Medição de `@dvmarques/admin-ds-components` após `npm run build` e `npm run inspect:packages`, Linux, Node 24.22.1, npm 11.19.1. Base medida em worktree limpo de `develop` no mesmo ambiente.

| Referência                                   | SHA        | JS/CSS publicados (B) | Gzip por arquivo (B) |
| -------------------------------------------- | ---------- | --------------------: | -------------------: |
| `develop` medido (#400/#402/#405 integrados) | `b921cfe`  |               316 009 |               94 404 |
| PR #398 após merge                           | HEAD da PR |               323 068 |               96 423 |
| **Delta**                                    |            |  **+7 059** (~+2,23%) | **+2 019** (~+2,14%) |

Cenário `admin-public` gzip **25 356 B** exigiu **25 350 → 25 400 B** após SmartTable/overscan no admin. Limites do pacote `components` inalterados (**323 400 / 96 700 B**); medição permanece abaixo dos tetos.

## Issue #461 — AdsToastProvider imperativo (27/12/2026)

Medição após `npm run build` e `npm run inspect:packages`, Linux, Node 24.22.1, npm 11.19.1. Base `7ddd8c3` medida em worktree limpo no mesmo ambiente.

| Referência     | JS/CSS publicados (B) | Gzip por arquivo (B) | Dist completo (B) |
| -------------- | --------------------: | -------------------: | ----------------: |
| Base `7ddd8c3` |               333 841 |              100 896 |           778 380 |
| Issue #461     |               344 818 |              104 254 |           807 870 |
| **Delta**      |           **+10 977** |           **+3 358** |       **+29 490** |

O delta é o módulo novo `toast-provider` (fila, timers, posições), a apresentação compartilhada do toast e o CSS da pilha (posições, animação de entrada, cores forçadas): CSS dos cenários `components-public`/`masked-input-public` 63 249 → 64 083 B minificado (gzip 11 154 → 11 278 B) e `admin-public` 110 414 → 111 248 B (gzip 17 119 → 17 247 B). O JS dos cenários não muda (a entrada não importa o provider e o tree-shaking o remove). Limites recalibrados só onde a medição estourou, medido + ~200 B arredondados: `components` 334 050 → 345 050 B e gzip 101 100 → 104 450 B (`browser-budget.json`), baseline de distribuição 707 800 → 734 650 B (limite com tolerância de 10%: 808 115 B), `components-public`/`masked-input-public` CSS gzip 11 200 → 11 500 B e `admin-public` CSS 110 500 → 111 450 B, gzip 17 150 → 17 450 B (`scenario-budget.json`).

Revisão técnica da #461 (foco reconciliado, regiões anunciadoras persistentes, pilha rolável): medição de `components` **353 114 B** JS/CSS publicados (gzip **106 674 B**), dist completo **823 139 B**; CSS do cenário `admin-public` **111 629 B** (gzip 17 321 B). Limites recalibrados só onde a medição estourou, medido + ~200 B arredondados: `components` 345 050 → 353 350 B e gzip 104 450 → 106 900 B (`browser-budget.json`), baseline de distribuição 734 650 → 748 500 B (limite com tolerância de 10%: 823 350 B) e `admin-public` CSS 111 450 → 111 850 B (`scenario-budget.json`).

Segunda revisão técnica da #461 (pausa reconciliada após restauração, F6 entre modal e notificações registrado pela camada toast, landmark da pilha): medição de `components` **363 195 B** JS/CSS publicados (gzip **109 393 B**), dist completo **841 637 B**; cenário `components-public` **34 687 B** minificado (gzip 12 387 B) e `admin-public` **77 418 B** (gzip 26 152 B) — o código de navegação por regiões é registrado pela camada toast e sai por tree-shaking de quem só usa diálogo, restando no trap apenas a cedência do `Tab` nas notificações. Limites recalibrados só onde a medição estourou, medido + ~200 B arredondados: `components` 353 350 → 363 400 B e gzip 106 900 → 109 600 B (`browser-budget.json`), baseline de distribuição 748 500 → 765 350 B (limite com tolerância de 10%: 841 885 B) e `admin-public` gzip 26 150 → 26 400 B (`scenario-budget.json`).

Terceira revisão técnica da #461 (helper compartilhado `focusToastControl` sobre a elegibilidade existente): dist completo de `components` **842 238 B**, único orçamento estourado; baseline de distribuição 765 350 → 765 850 B (limite com tolerância de 10%: 842 435 B, medido + ~200 B). Demais limites inalterados.

Issue #462 (`AdsNumberInput`): medição de `components` **379 113 B** JS/CSS publicados (gzip **114 340 B**), dist completo **878 183 B** (inclui a gramática estrita do parser pedida na revisão); cenários sem estouro (o JS dos cenários não importa o componente novo). Limites recalibrados só onde a medição estourou, medido + ~200 B arredondados: `components` 363 400 → 379 350 B e gzip 109 600 → 114 550 B (`browser-budget.json`), baseline de distribuição 765 850 → 798 550 B (limite com tolerância de 10%: 878 405 B). Segunda revisão (separadores via formatter auxiliar): medição **379 643 B**, dist **878 929 B**; limites 379 350 → 379 850 B e baseline 798 550 → 799 250 B (limite 879 175 B).

Issue #463 (`AdsCommandPalette`): medição de `admin` **194 952 B** JS/CSS publicados (gzip **52 758 B**), dist completo **416 395 B**; cenário `admin-public` **83 654 B** minificado (gzip **28 292 B**), CSS **114 735 B** (gzip **17 664 B**). O delta é o módulo novo `command-palette` (busca, recentes, teclado, integração opt-in no shell) e o CSS da paleta; como o shell referencia a paleta, o cenário do shell a inclui. Limites recalibrados só onde a medição estourou, medido + ~200 B arredondados: `admin` 178 400 → 195 200 B e gzip 48 650 → 52 950 B (`browser-budget.json`), baseline de distribuição 344 803 → 378 750 B (limite com tolerância de 10%: 416 625 B) e `admin-public` 77 450 → 83 850 B, gzip 26 400 → 28 500 B, CSS 111 850 → 114 950 B, CSS gzip 17 450 → 17 850 B (`scenario-budget.json`). Correções de revisão (seleção em caminho único, listbox no estado vazio, ids sem colisão, recentes normalizados): medição **195 521 B** (gzip **53 064 B**), dist **417 240 B**; limites 195 200 → 195 750 B, gzip 52 950 → 53 250 B e baseline 378 750 → 379 500 B (limite 417 450 B). Segunda revisão (emissão de recentes normalizada na seleção, mapa de itens compartilhado): medição **195 945 B** (gzip **53 190 B**), dist **418 022 B**, cenário `admin-public` **83 823 B** sem estouro; limites 195 750 → 196 150 B e baseline 379 500 → 380 250 B (limite 418 275 B).

Issue #464 (`AdsDescriptionList`/`AdsTimeline`): medição de `components` **387 104 B** JS/CSS publicados (gzip **116 691 B**), dist completo **897 409 B**; CSS dos cenários `components-public`/`masked-input-public` **67 842 B** (gzip **11 927 B**) e `admin-public` **118 113 B** (gzip **18 181 B**). O delta são os módulos novos `description-list`/`timeline` e o CSS do padrão de detalhe (densidades, grade, marcador e linha conectora, `forced-colors`). Limites recalibrados só onde a medição estourou, medido + ~200 B arredondados: `components` 379 850 → 387 350 B e gzip 114 550 → 116 900 B (`browser-budget.json`), baseline de distribuição 799 250 → 816 000 B (limite com tolerância de 10%: 897 600 B) e CSS 65 500 → 68 050 B, CSS gzip 11 500 → 12 150 B, `admin-public` CSS 114 950 → 118 350 B, CSS gzip 17 850 → 18 400 B (`scenario-budget.json`). Correções de revisão (densidade por ancestral mais próximo via custom properties, forced-colors dos tons, reflow das ações, carimbo sem `dateTime`): medição **387 303 B** (gzip **116 720 B**), dist **897 953 B**; único orçamento estourado foi o baseline de distribuição, 816 000 → 816 500 B (limite com tolerância de 10%: 898 150 B).

Issue #467 (linhas expansíveis e rodapé de totais na `AdsSmartTable`): medição de `admin` **200 246 B** JS/CSS publicados (gzip **53 846 B**), dist completo **427 123 B**; cenário `admin-public` **85 558 B** minificado (gzip **28 784 B**), CSS **119 436 B** (gzip **18 360 B**, sem estouro). O delta é a coluna de expansão com detalhe, o rodapé `tfoot` e o CSS correspondente. Limites recalibrados só onde a medição estourou, medido + ~200 B arredondados: `admin` 196 150 → 200 550 B e gzip 53 250 → 54 050 B (`browser-budget.json`), baseline de distribuição 380 250 → 388 650 B (limite com tolerância de 10%: 427 515 B) e `admin-public` 83 850 → 85 750 B, gzip 28 500 → 28 950 B, CSS 118 350 → 119 700 B (`scenario-budget.json`). Correções de revisão (rodapé contado nas linhas ARIA e espaço inferior de rolagem do foco): dist completo **427 551 B**; único orçamento estourado foi o baseline de distribuição do `admin`, 388 650 → 388 900 B (limite com tolerância de 10%: 427 790 B). Segunda revisão (reserva inferior pela altura real do rodapé via `ResizeObserver` e rodapé ausente sem linhas): medição de `admin` **201 897 B** (gzip **54 291 B**), dist completo **429 983 B**, cenário `admin-public` **86 005 B** (gzip **28 955 B**); limites recalibrados só onde estourou, medido + ~200 B arredondados: `admin` 200 550 → 202 100 B, gzip 54 050 → 54 500 B, baseline 388 900 → 391 100 B (limite com tolerância de 10%: 430 210 B) e `admin-public` 85 750 → 86 250 B, gzip 28 950 → 29 150 B.
