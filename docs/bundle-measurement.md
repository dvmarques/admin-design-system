# Medição de distribuição e tráfego de navegador

Execute `npm run build` e `npm run inspect:packages`. A inspeção mantém dois orçamentos independentes por pacote:

- **Distribuição**: todos os arquivos em `dist/`, incluindo mapas e declarações, com tolerância de 10% sobre `docs/bundle-baseline.json`.
- **JS/CSS publicados**: somente arquivos `.js`, `.mjs` e `.css` de `dist/`; exclui `.map` e `.d.ts`. O gzip soma cada arquivo compactado separadamente (nível 9), sem simular o carregamento de todos os arquivos.

Os limites de JS/CSS em `docs/browser-budget.json` foram calibrados a partir de um build limpo, com folga de cerca de 10% arredondada para cima. Quando a medição fica a poucos centenas de bytes do teto (por exemplo, após correções pequenas em JS publicado), aumente o limite apenas o necessário para cobrir o valor medido mais uma folga absoluta mínima de cerca de 200 B (arredondando dezenas/centenas), nunca para “ganhar margem” sem medição no SHA da PR. Registre na PR o delta observado em `inspect:packages`, o limite anterior e o novo. Medições históricas de referência (não substituem uma execução no commit atual; consulte o histórico em [bundle-baseline.md](bundle-baseline.md)): tokens 18632 B (3187 gzip), components 170367 B (51649 gzip), admin 108057 B (31647 gzip). Não representam desempenho de aplicações consumidoras.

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

Medição local após `npm run build`, Linux, Node 24.22.1, `inspect:packages` / script equivalente em `packages/components/dist` (59 artefatos `.js`/`.mjs`/`.css`, gzip nível 9 por arquivo).

| Etapa                                                                                    | JS/CSS publicados (B) | Gzip por arquivo (B) |
| ---------------------------------------------------------------------------------------- | --------------------: | -------------------: |
| SHA `d721e9c` (PR #401, rodada 1)                                                        |               315 777 |               94 333 |
| SHA `8a17c4a` (PR #401, rodada 2; medição local pós-`npm run build`, Linux Node 24.22.1) |               316 151 |               94 440 |
| SHA `c6b72be` (PR #401, rodada 3; mesma toolchain)                                       |               316 106 |               94 430 |
| **Delta** (d721e9c → c6b72be)                                                            |              **+329** |              **+97** |

Limites em `docs/browser-budget.json` para `@dvmarques/admin-ds-components`: **315 800 → 316 400 B** (real 316 106 B no SHA `c6b72be`, folga ~294 B) e **94 400 → 94 640 B** gzip (real 94 430 B, folga ~210 B). Rodada 2 verificada na [CI #47966700866](https://github.com/dvmarques/admin-design-system/actions/runs/47966700866) (SHA `8a17c4a`).
