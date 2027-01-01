# Qualidade de componentes públicos

Um componente público só é considerado concluído quando possui API TypeScript,
CSS compilado, documentação no Storybook, testes de comportamento e verificações
de acessibilidade aplicáveis. Componentes interativos devem ser operáveis por
teclado, expor um nome acessível e manter foco visível.

## Vitest

O Vitest é o executor de testes do projeto. Ele executa testes de unidades,
componentes React e contratos públicos de pacotes.

- `vitest.config.ts` configura o ambiente de testes. O projeto usa `jsdom`
  para simular um navegador e localizar testes TypeScript e TSX nos pacotes.
  O `jsdom` 30 exige Node 24.15 ou superior na linha 24: para desenvolver e executar
  os testes use Node `>=24.15`, que é o que `.nvmrc` resolve. O requisito público dos
  pacotes continua `engines.node >=24.0.0`.
- `vitest.setup.ts` prepara cada teste e inclui os matchers do Testing Library,
  permitindo asserções legíveis como `toHaveAttribute` e `toBeVisible`.

Exemplo:

```ts
expect(button).toHaveAttribute('aria-pressed', 'true');
```

## axe-core

`axe-core` é a ferramenta de auditoria automatizada de acessibilidade. Ela
analisa o HTML renderizado por componentes e identifica problemas comuns, como:

- botões sem nome acessível;
- campos de formulário sem label;
- imagens sem texto alternativo;
- atributos ARIA inválidos;
- erros de semântica e estrutura;
- parte das violações de contraste.

Ele complementa, mas não substitui, testes manuais com teclado, leitor de tela
e revisão visual. A suíte de primitivas usa verificações automatizadas de
acessibilidade para seus comportamentos públicos.

Exemplo conceitual:

```ts
import axe from 'axe-core';

const results = await axe.run(container);
expect(results.violations).toHaveLength(0);
```

## Playwright e testes end-to-end

O Playwright executa testes em navegadores reais: Chromium roda toda a suíte e
Firefox e WebKit rodam smoke, regressão de foco do dropdown e `theme-control` (ver abaixo).
Ele cobre comportamentos que o ambiente simulado do Vitest e JSDOM não reproduz
integralmente, como foco visível, navegação por teclado, CSS renderizado,
responsividade, hidratação do Next.js e fluxos completos entre componentes de
servidor e cliente.

[playwright.config.ts](../playwright.config.ts) define o endereço padrão da
aplicação e localiza os testes no diretório `e2e/`. Na CI, a matriz E2E
usa a imagem oficial `mcr.microsoft.com/playwright:v1.66.0-noble` fixada por
digest OCI, que já contém os navegadores e bibliotecas do sistema. O Playwright npm continua sendo instalado pelo lockfile
com `npm ci --ignore-scripts`; não se executa `playwright install-deps` nem
cache de `~/.cache/ms-playwright` nos jobs migrados.

A imagem atual é o **índice OCI** publicado em 13/11/2026 no
[Microsoft Artifact Registry](https://mcr.microsoft.com/en-us/product/playwright/tags):
`mcr.microsoft.com/playwright:v1.66.0-noble@sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe`.
O índice abrange as arquiteturas suportadas; não confundir seu digest com o
manifesto de arquitetura. O `@playwright/test` e as transitivas
`playwright`/`playwright-core` são fixados em 1.66.0 no lockfile.

Por padrão o E2E serve o build de produção do admin demo (`next start`), então
execute `npm run build` antes de rodar os testes. Para usar o servidor de
desenvolvimento (`next dev`, mais lento), defina `E2E_DEV=1`. Sem `E2E_DEV`, o
Playwright recusa um build ausente ou desatualizado: o build do admin demo grava
em `.next/e2e-build-stamp.json` uma impressão digital do código do demo, do
`dist` e do `package.json` dos pacotes, do `tsconfig.base.json` e do
`package-lock.json`, comparada antes dos testes.

```powershell
# Executar os testes end-to-end pela entrada oficial do repositório
npm run test:e2e

# Abrir o relatório visual da última execução
npx.cmd playwright show-report
```

### Snapshots visuais

Os snapshots visuais executam nos jobs E2E habilitados da CI de Pull Request Ready (não nas PRs Draft nem em PRs para `develop` cujo impacto permite dispensar E2E), sem
tolerância de diferença de pixels, e a única fonte da verdade são os baselines
Linux versionados (`*-chromium-linux.png`, ao lado de cada spec). Não há
baselines para outras plataformas e a execução local dos snapshots não é um
fluxo suportado.

Para aceitar uma mudança visual intencional:

1. Faça push da branch da PR.
2. Na aba Actions, execute o workflow "Atualizar baselines visuais"
   (`update-visual-baselines.yml`) escolhendo a branch da PR. Ele regenera os
   snapshots no container Playwright da CI, confirma que a suíte passa com os novos
   baselines e faz commit dos PNGs na branch.
3. Revise o diff das imagens na PR antes de aprovar; não aceite baselines apenas
   para eliminar uma falha.
4. O commit do workflow usa o `GITHUB_TOKEN` e, por isso, não dispara a CI da
   PR: faça um push adicional ou marque a PR como Draft e Ready for review para
   executar a verificação completa.

O workflow só roda em branches diferentes de `develop` e `master`.

### Preferências de acessibilidade

`e2e/accessibility-preferences.spec.ts` roda só em Chromium e emula movimento
reduzido, cores forçadas e maior contraste por estilo computado, sem snapshots.
O contraste dos tokens é verificado em `packages/tokens/tests/contrast.test.mjs`
a partir de uma lista central de pares (WCAG 2.2 AA, 4,5:1 para texto e 3:1 para
limites de controles, foco e indicadores). Detalhes em
[Acessibilidade visual dos estilos](visual-accessibility.md).

### Smoke em Firefox e WebKit

`e2e/smoke.spec.ts` roda nos três navegadores (projetos `chromium`, `firefox` e
`webkit` em `playwright.config.ts`). O smoke cobre `/`, `/clientes` e `/componentes`: carregamento sem erros de console
nem de página (incluindo hidratação), hidratação do botão de tema e navegação
pelo menu principal. Firefox e WebKit também executam `dropdown-focus.spec.ts` e
`theme-control.spec.ts` (esta última sobre `/catalogo/theme-control`). Não há
snapshots nesses navegadores.

Na CI, a matriz executa dois shards Chromium (1/2 e 2/2) e mantém os checks
"Fluxos no navegador (Firefox)" e "Fluxos no navegador (WebKit)". O required
check "Fluxos no navegador" agrega o resultado de toda a matriz: uma falha em
qualquer shard ou navegador bloqueia a PR. O WebKit do Playwright no Linux detecta quebras de motor,
mas não garante paridade com o Safari. Para rodar um navegador isolado:
`npx playwright test --project=firefox`.

A regressão `e2e/dropdown-focus.spec.ts` também roda nos projetos Firefox e WebKit, além do Chromium. Ela verifica a abertura por ArrowDown, Enter e Espaço, foco real sem deslocar a página, navegação, ativação e retorno de foco nos temas claro/escuro e em viewport estreita/larga, sem snapshots.

### Tempo de CI

Medido na CI (`ubuntu-latest`), no job "Fluxos no navegador". Antes da mudança
(`develop`, snapshots pulados): job de ~1 min 39 s, com ~40 s no passo do
Playwright. Depois (PR #96, 108 testes em Chromium com os snapshots ativos): job
de ~1 min 28 s, com ~43 s no passo do Playwright. O custo dos snapshots é de
cerca de 3 s por execução; a diferença total do job fica dentro da variação
entre runs.

Com a matrix (PR #97, primeira execução, com o cache dos navegadores ainda
frio), os jobs rodaram em paralelo: "Fluxos no navegador" (Chromium) em
~1 min 31 s, WebKit em ~1 min 27 s e Firefox em ~1 min 5 s, com o smoke levando
~5 s por navegador (4 testes). O tempo de relógio da CI não aumentou de forma
perceptível, porque os navegadores não rodam em série; os minutos totais de
runner crescem em cerca de 2 min 30 s por execução.

O diretório `e2e/` contém testes end-to-end com extensão `.spec.ts`. A suíte
atual valida o consumo público das primitivas no admin demo, a alternância de
tema pelo teclado, a ausência de erros de hidratação e snapshots dos temas
claro e escuro.

```text
e2e/
├── accessibility-preferences.spec.ts
├── account-notifications-organization.spec.ts
├── admin-demo-all-routes.spec.ts
├── admin-demo-routes.spec.ts
├── admin-demo.spec.ts
├── admin-shell-scroll.spec.ts
├── catalog.spec.ts
├── dashboard-sidebar-branding.spec.ts
├── data-display.spec.ts
├── dropdown-focus.spec.ts
├── form-control-layout.spec.ts
├── navigation-structure.spec.ts
├── overlay-position.spec.ts
├── overlay.spec.ts
├── pagination-responsive.spec.ts
├── popover-content.spec.ts
├── smart-table-advanced.spec.ts
├── smoke.spec.ts
└── theme-control.spec.ts
```

Cada spec com comparação visual tem, ao lado, uma pasta `<spec>-snapshots/` com os
baselines Linux; elas não aparecem na lista acima.

Os arquivos `e2e/axe.ts`, `e2e/routes.ts`, `e2e/hydration.ts`,
`e2e/full-page-shell.ts` e `e2e/theme-control.ts` são apoios compartilhados, não
testes: o primeiro injeta o `axe-core` da raiz na página (excluindo o
`nextjs-portal` do `next dev`) e o segundo lista as rotas do admin demo.

Esses testes abrem o admin de referência, alternam temas, validam controles por
teclado, verificam a ausência de divergências de hidratação e capturam
screenshots representativos dos temas claro e escuro.

### Validação por impacto

Para feedback rápido durante o desenvolvimento, `npm run validate:impact` (ou
`validate:impact:lint`, `:types` e `:test`) valida só os workspaces afetados em
relação ao ancestral comum de `develop`, com saída concisa. Não substitui
`npm run validate` antes de abrir ou atualizar uma PR. Na CI, o mesmo
classificador só dispensa builds de aplicações e E2E em PRs para `develop`;
veja `docs/ci-impact-validation.md`.

## Checklist pré-PR

Esta é a referência humana para os comandos e a checklist de validação antes
do PR. As instruções para agentes ficam em `AGENTS.md` e os critérios de
changes ficam em `openspec/config.yaml`.

Antes de abrir ou atualizar um PR, execute todos os comandos abaixo na raiz e
confirme que não há falhas:

```powershell
npm run format
npm run lint
npm run build
npm run typecheck
npm run test:quality
npm run test:e2e
```

O build vem antes de tipos e testes porque o admin demo importa os pacotes pelo
`dist`. O `.gitattributes` mantém o checkout em LF, inclusive no Windows com
`core.autocrlf=true`, para o `npm run format` passar sem ajuste local em um
checkout novo.

Uma working copy criada antes do `.gitattributes` continua com os arquivos em
CRLF mesmo após o `git pull`, e o `npm run format` falha;
`git add --renormalize .`, `git update-index --really-refresh` e `git checkout`
não resolvem. Execute uma única vez, na raiz:

```powershell
git status --short # precisa sair vazio
git rm --cached -r -q .
git reset --hard
```

A árvore precisa estar limpa: o `git reset --hard` descarta alterações não
commitadas. Faça commit ou `git stash` antes.

O comando `npm run validate` executa `format`, `lint`, `build`, `typecheck`,
`test:quality` e `test:e2e`, nesta ordem. `test:quality` inclui geração de
tokens, `test:quiet`, testes de release e CI, checagem de skills e dos arquivos
gerados. `test:quiet` isolado não equivale a `validate`.
A validação estrita do OpenSpec continua separada: `openspec.cmd validate --all --strict`.
Um check verde com etapas skipped não comprova que builds, E2E ou snapshots rodaram. Se uma alteração visual intencional modificar um
snapshot, revise o diff e regenere os baselines Linux pelo workflow manual
`update-visual-baselines.yml` na branch da PR; não aceite snapshots apenas para
silenciar uma regressão. Os testes E2E devem preferir nomes acessíveis, funções
ARIA, identificadores semânticos e headings de seção estáveis a textos
editoriais incidentais.

Os comandos de teste da checklist usam saída concisa para reduzir ruído. Em
caso de falha, o processo ainda retorna código diferente de zero. Para
investigar com todos os detalhes, execute:

```powershell
npm run test:verbose
npm run test:e2e:verbose
```

## Formulários

A família de formulários possui cobertura adicional para os contratos de
campos nativos, estados de validação, associação de rótulos e descrições,
grupos de seleção e consumo do CSS compilado sem Tailwind na aplicação
consumidora. Os exemplos ficam em `apps/docs/src/form.stories.tsx` e no
admin demo.

## Lint e worktrees locais

`npm run lint` analisa apenas o checkout corrente: checkouts aninhados em
`.claude/worktrees/**` são ignorados globalmente e não são modificados. Execute
o lint de cada worktree na própria raiz para verificá-lo. A raiz TypeScript é
resolvida pela localização de `eslint.config.mjs`, sem depender do diretório de
execução ou de configurações encontradas em outros checkouts.

A regressão `scripts/eslint-config.test.mjs` roda em `npm run test:ci`, incluído
em `npm run test:quality`. Ela verifica o lint com e sem checkout aninhado,
a detecção de erros nos arquivos próprios e a preservação dos arquivos ignorados.

Pastas temporárias com prefixo `lint-regression-*` na raiz são reservadas para
a regressão e ignoradas por Git, ESLint e Prettier. Se uma execução for
interrompida antes da limpeza automática, remova somente a pasta temporária
correspondente antes de repetir o teste.

`npm run lint` também executa o knip (`npm run check:deadcode`), que detecta
arquivos, exports e dependências sem uso; é assim que o gate de código morto
roda no job **Qualidade rápida** da CI, que chama os passos individualmente e
não executa `test:quality`. Para rodar só o ESLint, use `npm run lint:eslint`.
O plugin Playwright do knip fica desligado em `knip.json` porque os configs do
Playwright exigem build do admin demo, ausente nesse job; os specs E2E, de
auditoria visual e de páginas, além dos scripts de setup/teardown e do servidor
de páginas, são declarados como entrypoints explícitos.

## Cobertura na CI

O job **Qualidade rápida** publica dois artefatos por 14 dias:

- `cobertura-node-ci`: dados brutos V8 (`NODE_V8_COVERAGE`) de `npm run test:ci`; não é uma porcentagem consolidada.
- `cobertura-vitest`: relatório de `npm run test:coverage` (resumo, `coverage-summary.json` e `lcov`) dos testes React/Vitest sobre `packages/*/src`.

Na CI, o Vitest com cobertura usa timeout de 30 segundos por teste; o comando local
`test:unit:quiet` mantém o timeout padrão do Vitest.

O pipeline executa as suítes de CI e Vitest uma vez com as coberturas, em vez
de repetir os testes apenas para coletar dados; o comando local `test:quality`
permanece inalterado. Não há serviço externo de cobertura.

### Piso de cobertura (catraca)

`test:coverage` falha se a cobertura cair abaixo dos `thresholds` de
`vitest.config.ts` — globais e por pacote (`admin`, `components` e
`highlighted-code`; `tokens` tem apenas linhas-fonte geradas e fica fora do
piso por pacote). Como a CI roda `test:coverage` no job **Qualidade rápida**,
o piso é gate efetivo de PR.

Regra da catraca: **o piso só sobe**. Os pisos iniciais foram medidos em
26/12/2026 com `npm run test:coverage` na `develop` (`d028e4a`) — global:
linhas 96,94%, statements 93,99%, funções 94,74%, branches 90,49% — e travados
cerca de 0,3 p.p. abaixo do medido, só para ruído de arredondamento. Ao
melhorar a cobertura, suba o piso correspondente na mesma PR; baixar o piso
exige justificativa explícita na PR.

## Snapshot da API pública

`docs/api-snapshot.md` registra os exports e assinaturas de todos os
entrypoints publicados dos 4 pacotes (incluindo
`@dvmarques/admin-ds-components/masked-input`), gerado por
`scripts/api-snapshot.mjs` a partir dos `.d.ts` do build. Inclui também as
declarações internas alcançáveis a partir dos exports (ex.: uma interface
base não exportada estendida por props públicas, inclusive via referências
qualificadas por namespace), porque mudá-las pode quebrar consumidores sem
alterar nenhum export nominal. Classes entram pela declaração completa
(membros, estáticos e construtores) e símbolos mesclados registram todas
as declarações. Cada export registra também sua natureza
(`valor`, `tipo` ou `valor+tipo`), resolvida pelos caminhos efetivos de
reexportação: trocar `export { Widget }` por `export type { Widget }` — ou
`export *` por `export type *`, em qualquer elo da cadeia — elimina a
disponibilidade em runtime e aparece como diff, mesmo sem mudança de
assinatura; um caminho alternativo de valor mantém a natureza de valor. O
arquivo é tratado
como gate, não como documentação comum: uma PR só com o snapshot executa o
fluxo completo da CI, incluindo o `check:api`.

- `npm run check:api` regenera em memória e falha se a API divergir do
  snapshot. Roda encadeado no `verify:distribution` (job de distribuição/E2E
  da CI e workflows de release, após o build) e no `test:quality` local.
- Mudança intencional de API: `npm run build && npm run update:api` e revise
  o diff do snapshot na PR — é ele que torna adições, remoções e mudanças de
  assinatura visíveis na revisão.
