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

## 4. Revisão técnica (2 P1 + 2 P2)

- [x] 4.1 Foco/pausa: reconciliar o foco real em layout effect antes de armar o temporizador, hover independente, foco restaurado quando o `update` remove o controle focado (ou volta à origem) sem roubar de quem já mudou, duração reiniciada no update; testes unitários de remoção de ação/fechar focados com e sem hover, troca de foco durante o update e desmontagem do provider/toast focado.
- [x] 4.2 Anúncio acessível: regiões anunciadoras polida/assertiva persistentes e vazias na camada toast, um nó por toast visível (simultâneas, repetidas, mudança de severidade, fila sem anunciar), superfície visual da pilha sem papel vivo e solo intacto, `announcement` explícito vencendo a extração do texto apresentado; limitações e validação com tecnologia assistiva real pendente documentadas.
- [x] 4.3 Pilha vertical: `max-height: calc(100dvh - 2rem)` com fallback, rolagem vertical por teclado/toque/roda ao transbordar, sem overflow horizontal, preservando posições, ordem, largura e `pointer-events`, cores forçadas e movimento reduzido.
- [x] 4.4 E2E dedicado `e2e/toast-provider.spec.ts` com demo determinístico e relógio controlado (`page.clock`, sem sleeps arbitrários): FIFO/promoção, expiração, pausa hover/foco, remoção de controle focado, persistente→sucesso no mesmo nó, Desfazer, retorno de foco, modal, posições, pilha alta estreita e axe nos dois temas.

## 5. Segunda revisão técnica (1 P1 + 2 P2)

- [x] 5.1 P1 foco/pausa: sincronizar `focused` com o foco real na reconciliação (idempotente, sem roubar foco); testes unitários de remoção sem blur e restauração de fechar e ação únicos, refoco antes da expiração, permanência além da duração e retomada pelo restante; E2E de remoção/restauração de fechar e ação.
- [x] 5.2 P2 cross-browser: `toast-provider.spec.ts` no `testMatch` de Firefox/WebKit em `playwright.config.ts`, toque via CDP separado como exclusivo do Chromium com skip documentado, demais comportamentos nos três navegadores.
- [x] 5.3 P2 modal por teclado: `F6`/`Shift+F6` entre a camada modal e as notificações integrado ao trap de `overlay-utils`, `Tab` cíclico dentro das notificações, retorno ao elemento lembrado/modal com origem inerte ou desconectada, landmark nomeado da pilha, documentação em `docs/integration.md` e na spec, E2E só com teclado real (sem `.focus()` para o toast).
- [x] 5.4 Validação completa da segunda revisão (lint, format, typecheck, cobertura, build, `check:api`, `check:deadcode`, `inspect:packages`, OpenSpec strict e E2E local do spec), com budgets recalibrados só pela regra se a medição exigir.

## 6. Terceira revisão técnica (P2)

- [x] 6.1 P2 controle substituto: extrair `focusToastControl` em `overlay-utils` sobre `getEligibleFocusableElements` + `tryFocus` (ação/fechar primeiro, depois interativos da mensagem em ordem de tabulação, sucesso só com foco realmente movido), reutilizado pela pilha e pelo `AdsToast` solo com retorno `restoreToastFocus(origin)`/`restoreToastFocus(null)` ao esgotar candidatos; regressões de candidato oculto/inerte/desabilitado (inclusive `fieldset`), candidato seguinte válido e nenhum candidato com origem válida/modal aberto.
- [x] 6.2 Validação da terceira revisão (lint, format, typecheck, cobertura, build, `check:api`, `check:deadcode`, `inspect:packages`, OpenSpec strict e E2E Chromium do spec), com budgets recalibrados só pela regra se a medição exigir.
