# Licenças e atribuições

## Licença do projeto

O código próprio do Admin Design System é disponibilizado sob a
[licença MIT](../LICENSE.md), com copyright de 2026 de Daniel Marques.
Os manifests da raiz e dos workspaces declaram o identificador SPDX `MIT`.
A raiz e os aplicativos permanecem privados; os quatro pacotes de biblioteca estão preparados para publicação pública.

A licença MIT do projeto não substitui as licenças nem os avisos de copyright
dos materiais de terceiros, que devem ser preservados.

## Dependências e materiais de terceiros

O Admin Design System possui implementação própria. Materiais externos
incorporados ao projeto devem respeitar suas licenças e preservar as atribuições.

As licenças abaixo foram conferidas nos manifests das dependências diretas.
As versões e faixas de dependência estão registradas nos arquivos `package.json`
e no `package-lock.json`, evitando duplicar esse inventário nesta página:

| Dependência                                  | Licença    |
| -------------------------------------------- | ---------- |
| React, React DOM                             | MIT        |
| Next.js                                      | MIT        |
| Tailwind CSS e CLI                           | MIT        |
| TypeScript                                   | Apache-2.0 |
| ESLint e TypeScript ESLint                   | MIT        |
| Vitest                                       | MIT        |
| Playwright                                   | Apache-2.0 |
| axe-core                                     | MPL-2.0    |
| Testing Library, Storybook, JSDOM e Prettier | MIT        |
| react-imask e imask (peer opcional)          | MIT        |

`react-imask` e `imask` só são exigidos por quem importa o subpath opcional
`@dvmarques/admin-ds-components/masked-input`; suas dependências transitivas (`@babel/runtime-corejs3`,
`core-js-pure`, `prop-types`) também são MIT. O `core-js-pure` declara um script de instalação apenas informativo (mensagem de
apoio/funding), ignorável com `--ignore-scripts`, que é como a CI e o consumidor de verificação
instalam.

As dependências transitivas continuam sujeitas às licenças declaradas por
seus próprios distribuidores. Antes de uma publicação, a lista deve ser
regenerada a partir do lockfile e revisada com o processo de compliance do
projeto. Novos ícones, fontes, imagens ou snippets externos devem registrar
origem, licença e atribuição nesta página antes de serem incorporados.

## Ícones SVG incorporados

`@dvmarques/admin-ds-components` incorpora 20 desenhos SVG cujas fontes externas atuais são
identificadas individualmente no
[inventário de procedência](icons-license-audit.md), com links diretos para
os arquivos oficiais e licenças. Os antigos desenhos de origem não comprovada
foram substituídos nesta mudança; isso não comprova a autoria dos traçados
históricos.

- **18 ícones Feather**: licença MIT, Cole Bemis (2013–2023).
- **1 ícone Lucide** (`chevronsUpDown`): licença ISC, Lucide Icons and
  Contributors (2026).
- **1 ícone Hugeicons Free** (`building`): licença MIT, Hugeicons (2025).

A nomenclatura pública `AdsIcon`/`AdsIconName` foi preservada, assim como
o uso de `currentColor` e os tamanhos `sm`, `md` e `lg`. Os desenhos
passaram a representar a geometria original das fontes, de forma que há
mudanças visuais intencionais. Não foi adicionada biblioteca de runtime.

O [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) preserva os textos
integrais das licenças externas aplicáveis, com os respectivos copyrights.
O build de `@dvmarques/admin-ds-components` copia esse arquivo e o `LICENSE.md`
do Admin DS para `packages/components/dist/`. O verificador
`verify:package` exige que ambos sejam cópias exatas; o `package.json`
publica apenas `dist/`, garantindo que esses avisos acompanhem os artefatos
distribuídos.

A implementação está organizada internamente em `packages/components/src/icons/`,
com desenhos, tipos e componente separados. A API pública de `AdsIcon` permanece
em `@dvmarques/admin-ds-components`; a extração para um pacote futuro é opcional e
requer mudança própria. Veja a [arquitetura dos ícones](icon-architecture.md).

Novos SVGs externos devem ter arquivo oficial, licença e copyright
identificados antes da incorporação; mudanças subsequentes exigem atualização
da auditoria, dos avisos e dos testes.

## Fontes

A pilha tipográfica pública começa em `Inter` e termina em fontes de sistema
(`system-ui`, Roboto, Helvetica Neue e Arial, entre outras). Inter é distribuída
sob a SIL Open Font License 1.1, que permite uso comercial. Os pacotes
`@admin-ds/*` não empacotam arquivos de fonte nem dependem de fontes
proprietárias: as fontes de sistema da pilha são usadas só se já existirem no
dispositivo. As aplicações `admin-demo` e `docs` (privadas, não publicadas)
carregam a Inter pela dependência `@fontsource/inter` (OFL-1.1, arquivos woff2
hospedados no próprio build, sem CDN externa); o texto da licença acompanha o
pacote em `node_modules/@fontsource/inter/LICENSE`. Quem hospedar a Inter em
outra aplicação deve preservar o aviso de licença.

## Skills de design

As skills `design-taste-frontend`, `high-end-visual-design` e
`redesign-existing-projects` foram adaptadas da origem
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill), sob licença MIT,
com copyright de 2026 de Leonxlnx. São orientações de desenvolvimento em
`.agents/skills`, expostas em `.claude/skills` por symlinks, e não integram os pacotes de runtime.

O [aviso de licença e copyright](licenses/taste-skill-LICENSE.txt) é preservado
integralmente. A [licença consultada na origem](https://github.com/Leonxlnx/taste-skill/blob/6010f91a9935f1c167dfc500fb1a475681892e6b/LICENSE)
identifica a revisão usada nessa conferência; ela não identifica a revisão de
importação das skills. Os caminhos originais e os hashes de importação permanecem
em `skills-lock.json`; os textos atuais são adaptações locais para a identidade
do Admin Design System.

## Auditoria automatizada (#480)

Execute `npm run check:licenses` na raiz (npm 11 fixado pelo projeto). O comando
gera um SBOM CycloneDX do lockfile, incluindo dependências de desenvolvimento,
peers e opcionais, e confere as identidades `nome@versão` do inventário. O npm
11.19.1 agrupa identidades iguais no SBOM; o relatório preserva cada caminho,
escopo e origem do lockfile. Divergências de proveniência exigem revisão,
inclusive variantes empacotadas sem a mesma evidência de integridade. O sumário
JSON é gerado em `test-results/license-summary.json` (não versionar). Na
integração CI, o Security Gate usa o modo obrigatório e publica o relatório.
Falhas técnicas retornam código diferente de zero em ambos os modos.

A política aprovada em `.github/security/license-policy.json` permite MIT, ISC,
BSD-2/3-Clause, 0BSD, Apache-2.0 e BlueOak-1.0.0, sem dispensar atribuições. Licenças fora da
lista exigem revisão; GPL, AGPL, SSPL e UNLICENSED são restritas. Expressões AND
exigem todas as condições; OR registra a alternativa selecionada; WITH e
sintaxes não reconhecidas exigem revisão. Divergências entre SBOM e lockfile
não são automaticamente aprovadas. A origem é declaratória, não certificação.

`npm run check:licenses:enforce` retorna falha se houver pendências não aceitas.
A política foi aprovada em 2027-01-01 e o modo obrigatório foi configurado na CI.
Exceções são específicas por path, package, version, license e scope, com
owner, justification, evidence e reviewBy (YYYY-MM-DD); não usar curingas.
A revisão inicial vence em 2027-04-01 (90 dias). O aceite vale apenas para o
uso e distribuição documentados; alterações de versão, origem ou canal exigem
nova revisão. A CI avalia metadados e exceções, não certifica distribuição.

Os escopos do lockfile indicam desenvolvimento ou runtime/indeterminado, mas
não provam distribuição. Variantes opcionais de outras plataformas permanecem
no inventário. Revisar separadamente os tarballs reais (`npm pack` após build),
dependências incorporadas ao CSS/JS, fontes, SVGs e outros assets e os avisos
de terceiros. O SBOM não substitui essa revisão nem o parecer humano.

Inventário preliminar em 01/01/2027, commit c88217ff: declarações LGPL em
variantes opcionais de Sharp/libvips, MPL em axe-core e Lightning CSS, OFL em
Inter, CC-BY em caniuse-lite e BlueOak em dependências transitivas. Não são
incompatibilidades confirmadas; exigir revisão de uso e distribuição. O
inventário completo deve ser regenerado, não mantido manualmente.

A triagem por grupo, os riscos por canal de distribuição e a política aprovada
estão em [revisão de licenças #480](security/license-review-480.md).
O build do GitHub Pages copia a licença original da Inter e os avisos de ícones
para o site e o subdiretório Storybook; a biblioteca npm permanece sem fontes
incorporadas. O smoke dos tarballs verifica a ausência de assets binários
inesperados. Essas verificações não certificam a origem de todo código minificado.
