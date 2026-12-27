## 1. Fundação em components

- [x] 1.1 Extrair a apresentação interna do toast (variante, mensagem, ação, fechar) preservando API e DOM do `AdsToast` solo; adicionar `AdsToastLabels` e a chave `toast` em `AdsLabels`, com o solo lendo `labels.toast.close` quando `closeLabel` não é passado.
- [x] 1.2 Implementar `AdsToastProvider` e `useAdsToast` (`show`/`info`/`success`/`warning`/`error`/`dismiss`/`update`, erro sem provider, substituição por `id`, `onDismiss`), exportar tipos públicos e registrar o módulo cliente na verificação do pacote.
- [x] 1.3 Implementar fila com `maxVisible`, auto-dismiss por toast e padrão do provider, persistência com `null`/`Infinity`, pausa em hover/foco com retomada pelo restante, ação que dispensa, posição configurável, retorno de foco ao dispensar e CSS de entrada (movimento reduzido) e cores forçadas.

## 2. Demonstração, documentação e testes

- [x] 2.1 Adicionar testes do provider/hook (fila e limite, auto-dismiss com timers falsos, pausa hover e foco, update carregamento → sucesso/erro, ação, `onDismiss`, aria por severidade sem roubar foco, labels via `AdsProvider`, posições, erro sem provider, compatibilidade do `AdsToast` solo), mantendo a cobertura acima dos pisos e subindo os pisos se a medição melhorar.
- [x] 2.2 Adicionar story, entrada no catálogo do demo (`/catalogo/toast-provider`) com snippets regenerados, exclusão do hook no teste de cobertura do catálogo e no gerador de API do Storybook, matrizes do catálogo e de auditoria visual (inspeção humana pendente), nota de API, documentação em `docs/integration.md`, snapshot de API e nota de changelog.

## 3. Validação

- [x] 3.1 Formatar os arquivos alterados e confirmar `npm run format`.
- [x] 3.2 Executar lint, typecheck (incluindo type-tests), testes unitários, cobertura (pisos), build (pacotes, demo e Storybook), `verify:types`, `check:api`, `check:deadcode`, `inspect:packages` e `test:ci`; recalibrar budgets só pela regra do repo se a medição exigir. E2E fica para a CI.
- [x] 3.3 Executar `openspec validate --all --strict` com a versão 2.2.0 fixada.
