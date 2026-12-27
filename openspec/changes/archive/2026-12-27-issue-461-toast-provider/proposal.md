## Why

A issue #461 pede notificações imperativas: hoje o `AdsToast` é declarativo e isolado — cada tela mantém estado próprio (`open`/`onClose`), não há fila nem empilhamento (dois toasts se sobrepõem no mesmo canto), não há auto-dismiss, pausa, ação (ex.: Desfazer) nem atualização de um toast de carregamento para sucesso/erro. Com o `AdsProvider` da #465 já na `develop`, também falta a chave `toast` em `labels` para o nome acessível do fechar.

## What Changes

- Novo `AdsToastProvider` e hook imperativo `useAdsToast` em `components`: `toast.show(message, options)` e atalhos `info`/`success`/`warning`/`error` retornam o `id`; `toast.dismiss(id)` remove; `toast.update(id, options)` atualiza mensagem, variante, duração, ação e demais opções (fluxo carregamento → sucesso/erro). `id` explícito repetido substitui o toast existente no lugar (dedupe). Hook sem provider lança erro claro.
- Fila com empilhamento: `maxVisible` configurável (padrão 4); excedentes aguardam fora do DOM e são promovidos em ordem, com o temporizador começando na promoção. Auto-dismiss configurável por toast e padrão do provider (`duration`, padrão 5000 ms; `null`/`Infinity` = persistente), com pausa em hover e foco e retomada pelo tempo restante.
- Ação opcional por toast (`action: { label, onAction }`, ex.: Desfazer) que executa o callback e dispensa o toast; `onDismiss` opcional chamado uma vez em qualquer remoção.
- Posição configurável no provider (`position`, padrão `bottom-right`, o canto atual do `AdsToast`), incluindo centros e cantos superiores; em telas estreitas a pilha ocupa a largura disponível.
- Acessibilidade: anúncio por severidade sem roubar foco em regiões persistentes polida/assertiva separadas da superfície visual (um nó por toast visível; `announcement` explícito opcional para conteúdo rico, senão extração do texto apresentado), foco reconciliado quando um `update` remove o controle focado (inclusive restauração sem blur e refoco pausando de novo), `F6`/`Shift+F6` alternando entre o modal aberto e as notificações sem liberar o `Tab` para a página, landmark da pilha nomeado via `labels.toast.region` enquanto há toasts visíveis e rolável ao transbordar a viewport, nome do fechar via `labels.toast.close` do `AdsProvider` (prop `closeLabel` do toast vence), animação de entrada respeitando movimento reduzido e distinção de variante em cores forçadas sem depender só de cor. Validação com tecnologia assistiva real pendente e documentada.
- Nova chave `toast` em `AdsLabels` (`AdsToastLabels` com `close`), lida também pelo `AdsToast` solo quando `closeLabel` não é passado. O `AdsToast` declarativo continua funcionando sozinho, sem provider e sem mudança de API ou de DOM além da classe `ads-toast-close` no botão de fechar.
- Tipos públicos novos (`AdsToastProviderProps`, `AdsToastApi`, `AdsToastOptions`, `AdsToastUpdateOptions`, `AdsToastAction`, `AdsToastPosition`, `AdsToastLabels`), testes, story, catálogo do demo (`/catalogo/toast-provider`), matrizes, documentação de integração, snapshot de API e nota de changelog.

Fora do escopo: promessas (`toast.promise`), swipe para dispensar, agrupamento/colapso visual da pilha, ícone por variante no toast (o visual atual é preservado), título/descrição estruturados (a mensagem é `ReactNode` composicionável, como os filhos do `AdsToast`), posição por toast (só no provider, uma pilha por provider) e migração dos usos declarativos existentes no demo.

## Capabilities

### New Capabilities

Nenhuma: o comportamento novo estende a capability existente de notificações.

### Modified Capabilities

- `toast-notifications`: provider imperativo com fila, auto-dismiss com pausa, ação, atualização, posição configurável e label do fechar via `AdsProvider`, preservando o toast declarativo.

## Impact

Pacote `components` (exports novos `AdsToastProvider`/`useAdsToast` e tipos; chave `toast` em `AdsLabels`; CSS compilado ganha a animação de entrada da pilha e regras de cores forçadas do toast), catálogo do demo, Storybook e docs. Adição compatível, sem dependências novas; budgets só se a medição exigir, pela regra de `docs/bundle-measurement.md`. Trabalho da biblioteca separado do da demonstração: a demo só consome a API pública.
