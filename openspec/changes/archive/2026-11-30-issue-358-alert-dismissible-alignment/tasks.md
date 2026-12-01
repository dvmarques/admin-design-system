## 1. Implementação

- [x] 1.1 Ajustar alinhamento do AdsAlert sem título/ações e dismissível, preservando API, classes públicas e layout estruturado.
- [x] 1.2 Adicionar regressões unitárias de alinhamento, composição e acessibilidade.

## 2. Demonstração e integração

- [x] 2.1 Adicionar exemplos no Storybook e Admin Demo: texto curto com e sem link e título com descrição longa.
- [x] 2.2 Adicionar E2E de geometria, responsividade, temas e fechamento usando CSS compilado no Next.js.
- [x] 2.3 Registrar o impacto público no CHANGELOG e orientar remoção dos overrides.

## 3. Validação

- [x] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [x] 3.2 Executar `npm run validate` (lint, build, tipos, qualidade, consumo e E2E), confirmar ausência de falhas em `npm run test:e2e`; para diagnóstico usar `npm run test:e2e:verbose`.
- [x] 3.3 Validar OpenSpec estritamente com `openspec.cmd validate --all --strict` ou equivalente Linux fixado na CI.
- [x] 3.4 Revisar diff, acessibilidade e snapshots; se necessário, atualizar somente diferenças intencionais revisadas pelo workflow Linux de baselines.

## Evidências de validação

- SHA funcional validado: `6c1a7db9cc93be44b6342fb7307a0b02724451cd`.
- [CI](https://github.com/dvmarques/admin-design-system/actions/runs/46491448612): format, lint, builds, tipos, qualidade, distribuição, smoke Next.js externo, Chromium 1/2 e 2/2, Firefox, WebKit e OpenSpec estrito aprovados. A suíte de release foi dispensada por não se tratar de release.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/46491448677) e [GitHub Pages](https://github.com/dvmarques/admin-design-system/actions/runs/46491448622) aprovados.
- A validação equivalente foi executada na CI porque o checkout e o registry npm estavam bloqueados por DNS no ambiente local naquela rodada.
- Diff revisado estaticamente; os snapshots existentes passaram, sem regeneração. Testes confirmaram alinhamento nos dois temas, conteúdo com link, layout com título e fechamento por teclado.

## Evidências da revisão (sugestões do Revisor)

- 3.2 marcada com a CI Linux como evidência, conforme aceite do Daniel em 30/11/2026: [CI run 46500257065](https://github.com/dvmarques/admin-design-system/actions/runs/46500257065) verde no HEAD `54b3ef2768691b1a08fcad4534bb99bc2b5c281f` (qualidade rápida, distribuição, Chromium 1/2 e 2/2, Firefox e WebKit aprovados; validação de release dispensada por não se tratar de release). Contexto local: `npm run validate` executado em 30/11/2026, 16:43–16:51 (BRT), no Marques-Dell (Windows, Node 24.21.0, npm 12.2.1), worktree `C:\source\worktrees\admin-design-system-358-sugestoes`, HEAD `853bb4d1cb0f1609ced93c8c9c089ef95369bfca`, após `npm ci`. Resultado: exit code 1. Format, lint, build, `test:output`, `verify:optional-peer`, typecheck e `test:quality` (Vitest 88 arquivos/1611 testes) aprovados; E2E com 622 passed, 1 skipped e 11 failed. Dez falhas são de snapshots sem baseline `chromium-win32` (o repositório só versiona baselines `chromium-linux`); a outra foi timeout de hidratação no WebKit em `dropdown-focus.spec.ts:37`, que passou ao repetir o arquivo isoladamente (11/11). Baselines win32 gerados localmente foram descartados, sem commit. Os snapshots visuais têm referência Linux, validada pela CI acima.
- `e2e/alert.spec.ts`: a regex `/^(?:flex-|flow-)?start$/` foi removida. A forma sugerida `/^(flex-)?start$/` falhou localmente nos dois temas, porque o Chromium 159 do Playwright 1.65.1 serializa `align-items: flex-start` computado como `flow-start` (o Firefox 159 devolve `flex-start`). O teste agora compara com a serialização do próprio navegador para um elemento de referência com `flex-start`; o Daniel aceitou essa comparação no lugar da regex.
- Novo E2E visual `AdsAlert: mensagem sem título em várias linhas mantém a apresentação nos temas`: alerta dismissível sem título no Admin Demo, viewport 390 px, compact e callout nos temas claro e escuro. Verifica no mínimo três linhas, centros de ícone, corpo e fechar a até 1 px, ausência de overflow horizontal e `toHaveScreenshot`. Local Chromium `e2e/alert.spec.ts`: 7/7 aprovados (com baselines win32 temporários, descartados).
- Baselines Linux gerados pelo workflow `update-visual-baselines.yml` ([run 46498088224](https://github.com/dvmarques/admin-design-system/actions/runs/46498088224)), commit `72995100`: somente os quatro PNGs novos `alert-sem-titulo-multilinha-{compact,callout}-{light,dark}-chromium-linux.png`, sem alteração de baselines existentes; revisados visualmente.
