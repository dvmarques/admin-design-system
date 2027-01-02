## Why

A issue #463 pede o ponto de entrada de busca global que falta no shell: navegação, conta, notificações e organização existem, mas não há paleta de comandos (Ctrl+K) para buscar rotas e ações — item padrão de admin moderno e o diferencial mais visível que falta no catálogo.

## What Changes

- Novo `AdsCommandPalette` em `@dvmarques/admin-ds-admin`: diálogo modal controlado (`open`/`onOpenChange`) sobre o `AdsDialog`, com busca textual, grupos de itens e ações extras opcionais. Cada item tem `id`, `label`, `description`, `icon`, `keywords`, `href`, `disabled` e `onSelect` opcionais.
- Filtro interno tolerante a acentos e caixa sobre label, descrição, keywords e nome do grupo; todos os termos digitados precisam casar. Sem busca, itens recentes (em memória, sem persistência automática) aparecem primeiro; `recentIds`/`onRecentIdsChange` permitem ao consumidor controlar e persistir se quiser.
- Teclado acessível no padrão combobox/listbox: foco inicial na busca, `aria-activedescendant`, setas ↑/↓ com ciclo pulando desabilitados, Home/End, PageUp/PageDown, Enter seleciona, Escape e clique fora fecham devolvendo o foco à origem. Contagem de resultados anunciada em região polida; estado vazio com texto próprio.
- Integração opt-in no shell: `AdsAdminShell` aceita a prop `commandPalette` com a mesma configuração (grupos alimentados pela navegação estruturada do consumidor, ações, labels) e gerencia abertura e recentes; o atalho Ctrl+K/Cmd+K só é registrado quando a prop é informada (`shortcut={false}` desliga). Sem a prop, nenhum listener global é instalado e o shell não muda. `AdsAdminShell.CommandPalette` expõe o componente controlado para composição manual.
- Labels próprios com chave `commandPalette` em `AdsLabels` via augmentation do pacote admin (padrões pt-BR, override do `AdsProvider` e prop local vencendo por chave).
- Story, catálogo do demo em `/catalogo/command-palette`, demo com a paleta ativa no shell (Ctrl+K sobre a navegação do demo), documentação de integração, inventário visual com inspeção humana pendente, changelog 0.1.9 e snapshot de API atualizados.

Fora do escopo: busca assíncrona/remota, ranking fuzzy com pontuação, persistência automática de recentes (localStorage), atalhos por item exibidos na lista e qualquer dependência nova. O pacote não conhece o roteador: item com `href` sem handlers navega pelo link nativo; com `onSelect` (do item ou da paleta), o consumidor decide a navegação.

## Capabilities

### New Capabilities

- `command-palette`: paleta de comandos Ctrl+K integrada ao shell, com busca de rotas/ações, recentes em memória e navegação por teclado acessível.

### Modified Capabilities

Nenhuma: a integração no shell é aditiva e opt-in; sem a prop nova, o comportamento atual é idêntico.

## Impact

Pacote `admin` (exports novos e prop opcional no shell, sem breaking), demo/catálogo e Storybook, docs de integração e changelog. Budgets de bundle recalibrados pela regra do repo e pisos de cobertura mantidos ou elevados pela catraca.
