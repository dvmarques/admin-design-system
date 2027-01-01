# Revisão de licenças — issue #480

Data: 2027-01-01. Inventário do lockfile da branch da PR #481, SHA `3342cab`.
A execução real em npm 11.19.1 no SHA `8012e65` reportou 616 ocorrências de
dependências (577 permitidas, 39 em revisão, nenhuma restrita ou exceptuada).
[Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/53207364398),
[relatório JSON](https://github.com/dvmarques/admin-design-system/actions/runs/53207364398/artifacts/18428189844).

Esta é uma triagem técnica e proposta de política, não certificação jurídica.
As decisões de aceite e ativação do modo enforce dependem do mantenedor.
A allowlist e as exceções vigentes permanecem inalteradas nesta revisão.

## Distribuição e evidências

- A análise estática do grafo do lockfile percorreu dependencies,
  optionalDependencies e peerDependencies dos quatro workspaces públicos,
  resolvendo entradas aninhadas e links de workspaces. Nenhuma das 39
  ocorrências sinalizadas é alcançada por esse grafo. Não prova ausência de
  código ou dados incorporados durante build.
- O demo privado no npm alcança Sharp e caniuse-lite via Next.js, e Inter
  diretamente. Também alcança as cópias independentes de @emnapi/runtime e
  tslib via variante opcional de Sharp WASM. O Storybook alcança Inter.
- [Smoke dos tarballs](https://github.com/dvmarques/admin-design-system/actions/runs/53207364440/job/164768197114):
  quatro pacotes 0.1.7 efetivamente empacotados (tokens 13 arquivos, components
  270, highlighted-code 20, admin 104), consumo externo Next.js aprovado.
  O verificador exige LICENSE.md, THIRD_PARTY_NOTICES.md para components e
  proíbe node_modules, código-fonte privado e arquivos sensíveis nos pacotes.
  O build de components confere a igualdade dos avisos com os originais.
  Acrescentada checagem de arquivos de fontes, binários nativos e WASM no
  conteúdo dos tarballs; execução desta checagem nova depende da CI do novo SHA.
- [Build de Pages](https://github.com/dvmarques/admin-design-system/actions/runs/53207364457/job/164768040401):
  confirmou arquivos Inter WOFF/WOFF2 no Storybook. Apps privados no npm ainda
  são distribuídos publicamente no Pages. Não foi encontrada cópia explícita
  do aviso OFL na montagem anterior. O montador agora copia os avisos de Inter
  e dos SVGs nos dois destinos; validar no próximo build.
- [OpenSpec](https://github.com/dvmarques/admin-design-system/actions/runs/53207364440/job/164768196759):
  a validação estrita da change passou no SHA `8012e65`. Revalidar o SHA final.

## Proposta de decisões por grupo

| Grupo                                         | Ocorrências | Recomendação                                                                                                                                                                                                                            |
| --------------------------------------------- | ----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BlueOak-1.0.0                                 |           4 | Incluir na allowlist após aprovação; preservar texto ou link quando redistribuído.                                                                                                                                                      |
| Sharp/libvips LGPL e expressões AND           |          14 | Aceite condicionado ao uso separado no demo/build; sem libvips incorporado nos tarballs do ADS. Se redistribuir binários, verificar avisos, código-fonte e obrigações de combinação/relink conforme a licença aplicável.                |
| MPL-2.0 (axe-core, Lightning CSS e variantes) |          13 | Aceite condicionado a testes/tooling e não incorporação de código MPL em artefatos sem tratamento; se houver distribuição, preservar avisos e disponibilização do código coberto. CSS gerado pelo compilador não é automaticamente MPL. |
| Inter OFL-1.1                                 |           1 | Aceite para fonte não modificada com copyright e licença original publicados no Pages; verificar a nova cópia. Não aplicar exceção genérica a fontes.                                                                                   |
| caniuse-lite CC-BY-4.0                        |           1 | Aceite condicionado a dados de compatibilidade usados pelo Next/build; se dados forem redistribuídos, atribuir autores/origem, licença e indicar alterações.                                                                            |
| Proveniência divergente                       |           6 | Não suprimir pelo nome. Comparar os três pacotes embutidos em oxide-wasm32-wasi 4.3.5 com as versões independentes, incluindo manifests, avisos, conteúdo e integridade do tarball pai.                                                 |

As 6 ocorrências correspondem a três identidades repetidas; as entradas
embutidas não declaram integridade/resolved individual porque estão no tarball
pai com integridade SHA-512 declarada. Isso explica a divergência do lockfile,
mas não prova que os conteúdos sejam iguais. As cópias independentes e
embutidas continuam em revisão até verificar as evidências reais. O acesso
local ao registry npm não está disponível, portanto não foram extraídos os
tarballs upstream nesta revisão.

## Proposta de política para aprovação

- Allowlist: manter MIT, ISC, 0BSD, BSD-2-Clause, BSD-3-Clause, Apache-2.0;
  acrescentar BlueOak-1.0.0 após aprovação.
- OFL, CC-BY, MPL e LGPL continuam condicionais por pacote, versão, caminho,
  expressão, escopo, justificativa, evidência, owner e validade. Não aprovar
  famílias inteiras globalmente; não usar curingas. Para os 29 casos de licença
  condicional, registrar exceções apenas após evidência de canal/obrigações.
- Para proveniência divergente, revisar os tarballs originais e registrar a
  conclusão ou corrigir a origem. Não aceitar divergência sem evidência.
- GPL, AGPL, SSPL, UNLICENSED e desconhecidas continuam bloqueantes em
  enforce quando não houver aceite específico válido. Expressões AND, OR e WITH
  seguem a política existente.
- Sugestão de validade inicial das exceções: 90 dias, com responsável definido
  pelo mantenedor; reavaliar mudanças de versão, dependências e distribuição.
- Não ativar enforce até concluir a verificação de distribuição e aprovar
  os aceites específicos. Reexecutar o modo enforce, provar falha com fixture
  incompatível e sucesso com inventário aceito, e validar CI/OpenSpec no SHA final.

## Inventário das ocorrências em revisão

Lista gerada do lockfile neste SHA para evidência histórica, não inventário
operacional paralelo. O relatório da CI continua sendo a fonte dinâmica.

| Caminho                                                                     | Versão       | Licença                                  | Escopo                          | Motivo                    |
| --------------------------------------------------------------------------- | ------------ | ---------------------------------------- | ------------------------------- | ------------------------- |
| `node_modules/@emnapi/runtime`                                              | 1.11.3       | MIT                                      | runtime/indeterminado, opcional | proveniência divergente   |
| `node_modules/@fontsource/inter`                                            | 5.3.2        | OFL-1.1                                  | runtime/indeterminado           | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-darwin-arm64`                              | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-darwin-x64`                                | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linux-arm`                                 | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linux-arm64`                               | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linux-ppc64`                               | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linux-riscv64`                             | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linux-s390x`                               | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linux-x64`                                 | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linuxmusl-arm64`                           | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-libvips-linuxmusl-x64`                             | 1.3.5        | LGPL-3.0-or-later                        | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-wasm32`                                            | 0.35.6       | Apache-2.0 AND LGPL-3.0-or-later AND MIT | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-win32-arm64`                                       | 0.35.6       | Apache-2.0 AND LGPL-3.0-or-later         | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-win32-ia32`                                        | 0.35.6       | Apache-2.0 AND LGPL-3.0-or-later         | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@img/sharp-win32-x64`                                         | 0.35.6       | Apache-2.0 AND LGPL-3.0-or-later         | runtime/indeterminado, opcional | licença fora da allowlist |
| `node_modules/@isaacs/nonrecursive-glob-match`                              | 1.1.0        | BlueOak-1.0.0                            | dev                             | licença fora da allowlist |
| `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/runtime`  | 1.11.3       | MIT                                      | dev, opcional, embutido         | proveniência divergente   |
| `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@tybys/wasm-util` | 0.10.3       | MIT                                      | dev, opcional, embutido         | proveniência divergente   |
| `node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/tslib`            | 2.8.1        | 0BSD                                     | dev, opcional, embutido         | proveniência divergente   |
| `node_modules/@tybys/wasm-util`                                             | 0.10.3       | MIT                                      | dev, opcional                   | proveniência divergente   |
| `node_modules/axe-core`                                                     | 4.14.1       | MPL-2.0                                  | dev                             | licença fora da allowlist |
| `node_modules/caniuse-lite`                                                 | 1.0.30001835 | CC-BY-4.0                                | runtime/indeterminado           | licença fora da allowlist |
| `node_modules/graceful-fs`                                                  | 4.2.12       | BlueOak-1.0.0                            | dev                             | licença fora da allowlist |
| `node_modules/lightningcss`                                                 | 1.33.0       | MPL-2.0                                  | dev                             | licença fora da allowlist |
| `node_modules/lightningcss-android-arm64`                                   | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-darwin-arm64`                                    | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-darwin-x64`                                      | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-freebsd-x64`                                     | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-linux-arm-gnueabihf`                             | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-linux-arm64-gnu`                                 | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-linux-arm64-musl`                                | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-linux-x64-gnu`                                   | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-linux-x64-musl`                                  | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-win32-arm64-msvc`                                | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lightningcss-win32-x64-msvc`                                  | 1.33.0       | MPL-2.0                                  | dev, opcional                   | licença fora da allowlist |
| `node_modules/lru-cache`                                                    | 11.6.0       | BlueOak-1.0.0                            | dev                             | licença fora da allowlist |
| `node_modules/minimatch`                                                    | 11.0.9       | BlueOak-1.0.0                            | dev                             | licença fora da allowlist |
| `node_modules/tslib`                                                        | 2.8.1        | 0BSD                                     | runtime/indeterminado, opcional | proveniência divergente   |

## Fontes consultadas

- [Blue Oak Model License 1.0.0](https://blueoakcouncil.org/license/1.0.0).
- [MPL 2.0 FAQ — Mozilla](https://www.mozilla.org/en-US/MPL/2.0/FAQ/).
- [Sharp/libvips — avisos de terceiros](https://github.com/lovell/sharp-libvips/blob/main/THIRD-PARTY-NOTICES.md).
- [libvips — licença](https://github.com/libvips/libvips/blob/master/LICENSE).
- [SIL — fontes e licenciamento](https://software.sil.org/fonts/faq/).
- [CC BY 4.0 — texto legal](https://creativecommons.org/licenses/by/4.0/legalcode).
- [caniuse-lite — origem e licença dos dados](https://github.com/browserslist/caniuse-lite/blob/main/README.md).
- [Auditoria dos SVGs](../icons-license-audit.md) e [avisos](../../THIRD_PARTY_NOTICES.md).

As referências upstream descrevem as obrigações gerais; não comprovam por si
a composição ou a licença efetiva de cada tarball na versão travada.

## Evidência de proveniência — 2027-01-01

[Security Gate, SHA `33edb3b`](https://github.com/dvmarques/admin-design-system/actions/runs/53209932796/job/164776191927):
comparação de arquivos dos tarballs publicados, sem executar código dos pacotes.
Foram conferidos SHA-512 do lockfile para o pacote pai oxide-wasm32-wasi 4.3.5
e para cada tarball independente, manifests, caminhos e SHA-256 dos conteúdos.
Os três pares não apresentam arquivos ausentes, extras ou diferentes.

- `@emnapi/runtime@1.11.3` (MIT): 17 arquivos em cada cópia; LICENSE idêntico.
- `tslib@2.8.1` (0BSD): 14 arquivos em cada cópia; LICENSE.txt e
  CopyrightNotice.txt idênticos.
- `@tybys/wasm-util@0.10.3` (MIT): 39 arquivos em cada cópia; nenhuma das duas
  contém arquivo de aviso separado encontrado pelo diagnóstico. O manifest e
  o conteúdo são idênticos, mas a ausência do aviso exige cuidado antes de
  redistribuição. A [página npm](https://www.npmjs.com/package/@tybys/wasm-util/v/0.10.3)
  declara MIT. O [LICENSE do repositório oficial](https://github.com/toyobayashi/wasm-util/blob/main/LICENSE)
  consultado nesta data (blob `772a335c052c7df8835f91bf47bb1e2845ba201e`) traz
  MIT e copyright de Toyobayashi; refs v0.10.3 e 0.10.3 não foram encontradas.
  Não afirmar que o aviso upstream da branch main corresponde à revisão de
  publicação sem evidência adicional.

A divergência de proveniência entre as cópias foi explicada e a identidade
de conteúdo comprovada para as seis ocorrências atuais. Recomenda-se aceite
específico limitado à versão e evidência verificadas, não alteração genérica
da regra de proveniência. A pendência de atribuição de wasm-util permanece
explícita. Não foram registradas exceções nem ativado enforce nesta etapa.

No mesmo SHA, [CI](https://github.com/dvmarques/admin-design-system/actions/runs/53209932784)
e [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/53209932798)
concluíram com sucesso, incluindo OpenSpec estrito e smoke dos tarballs com
a nova checagem de assets. O diagnóstico temporário foi removido do workflow
após coleta; não é parte do gate permanente.

## Política aprovada e aceites — 2027-01-01

O mantenedor aprovou a política proposta nesta data. A configuração versionada
é a fonte operacional: BlueOak-1.0.0 foi incluída na allowlist (4 ocorrências),
e as demais 35 ocorrências recebem aceites específicos, com validade até
2027-04-01, owner `dvmarques` e evidências. São 29 casos condicionais de
licença e 6 casos de proveniência. Não foram adicionadas exceções para GPL,
AGPL, SSPL, licenças desconhecidas ou ausentes.

Os aceites limitam o uso ao contexto atual documentado: tooling/testes e demo,
sem incorporar pacotes condicionais nos tarballs públicos da biblioteca;
Inter tem atribuição explícita no Pages. Redistribuição de código/dados MPL,
LGPL, CC-BY ou de outros materiais exige nova verificação das obrigações. Não
há certificação jurídica ou comprovação de ausência de todo código minificado.

Para wasm-util, o commit [efb17cc](https://github.com/toyobayashi/wasm-util/blob/efb17cc128a30fb16b58127738f09c8871a3f7d1/package.json)
confirma a versão 0.10.3 e a declaração MIT; LICENSE, LICENSE.md e LICENSE.txt
não foram encontrados nessa revisão. O aviso MIT do upstream atual, blob
`772a335c052c7df8835f91bf47bb1e2845ba201e`, está preservado integralmente em
`licenses/wasm-util-LICENSE.txt` como referência complementar, não como prova
de aviso presente na publicação 0.10.3. O aceite das duas ocorrências é para
uso no toolchain de desenvolvimento, sem redistribuição de wasm-util. Antes
de redistribuir código, obter e preservar a atribuição aplicável à versão.

O Security Gate foi configurado para executar `npm run check:licenses:enforce`.
Resultado esperado para o inventário atual: 581 permitidas, 35 com exceção,
zero em revisão ou restritas. A confirmação real do modo obrigatório depende
da execução no novo SHA. O modo advisory continua disponível para diagnóstico.
