## Context

O `AdsAdminShell` compõe navegação estruturada por JSX (`NavigationSection/Group/Item` com links do consumidor) e não tem busca global. O demo já mantém a navegação como dados (`NavigationGroup/Item` locais em `demo-navigation.tsx`), que é a fonte natural para alimentar a paleta. Os precedentes são o `AdsDialog` (modal com foco, Escape, backdrop e retorno de foco), o padrão combobox/listbox com `aria-activedescendant` do `AdsCombobox` e as labels administrativas via augmentation de `AdsLabels` (#465).

## Decisions

- **Paleta no pacote `admin`, sobre `AdsDialog`.** É composição administrativa (conhece shell e navegação), não componente genérico; reaproveita portal, trap de foco, Escape, backdrop e retorno de foco do diálogo sem duplicar a camada de overlay. Sem botão de fechar visível: a busca é o primeiro elemento focável e recebe o foco inicial; Escape e clique fora fecham.
- **Abertura controlada, atalho opt-in.** `AdsCommandPalette` é controlado (`open`/`onOpenChange`) e só registra Ctrl+K/Cmd+K com `shortcut`. No shell, passar `commandPalette` é o opt-in: o shell gerencia abertura/recentes e registra o atalho (desligável com `shortcut={false}`); sem a prop, nenhum listener global existe. Nada de listener surpresa para quem só atualiza o pacote.
- **Dados, não JSX.** Grupos e itens são dados (`label`, `description`, `icon`, `keywords`, `href`, `disabled`, `onSelect`), espelhando a navegação estruturada que o consumidor já mantém para a sidebar; ações extras entram como grupo próprio opcional. O pacote não conhece o roteador: `href` sem handlers é link nativo; com `onSelect`, o consumidor navega.
- **Filtro interno simples e previsível.** Normalização sem acentos/caixa e casamento de todos os termos sobre label, descrição, keywords e grupo. Sem ranking fuzzy: a ordem declarada é a ordem exibida, como na sidebar.
- **Recentes em memória.** Selecionar registra o item (deduplicado, mais recente primeiro, teto `maxRecents`) e, sem busca, os recentes abrem a lista. Sem persistência automática: `recentIds`/`onRecentIdsChange` deixam o consumidor controlar e persistir onde quiser.
- **Teclado no padrão combobox/listbox.** Input com `role="combobox"`, `aria-expanded`, `aria-controls` e `aria-activedescendant`; opções com `role="option"` e `aria-selected`, grupos com `role="group"` nomeado. Setas ciclam pulando desabilitados, Home/End e PageUp/PageDown movem o ativo, Enter seleciona, hover sincroniza o ativo e o ativo rola para a vista. Contagem de resultados em região `aria-live` polida.
- **Labels pela augmentation existente.** Chave `commandPalette` em `AdsLabels` (título, placeholder, recentes, ações, vazio e contagem), padrões pt-BR, provider e prop local vencendo por chave, como as demais composições do pacote admin.
- **CSS só com tokens.** Classes `ads-command-palette-*` no `styles.css` do pacote admin, usando variáveis `--ads-*` (superfície, hover, foco, texto muted), temas claro/escuro e `prefers-reduced-motion`/`forced-colors` respeitados pelos tokens e bordas existentes.

## Alternatives considered

- **Paleta genérica em `components`:** rejeitada; o valor está na integração com shell/navegação e nas labels administrativas. Quem quiser só o diálogo já tem `AdsDialog`.
- **Atalho global sempre ativo no shell:** rejeitada; listener global sem opt-in surpreende consumidores e pode colidir com atalhos da aplicação.
- **Persistir recentes em localStorage:** rejeitada; armazenamento é decisão do consumidor (privacidade, multiusuário no mesmo navegador). O par controlado cobre o caso.
- **Biblioteca de command palette (cmdk etc.):** rejeitada; dependência nova para um padrão que o repo já cobre com diálogo + listbox.

## Risks

- Colisão do Ctrl+K com atalhos do navegador/aplicação: mitigada pelo opt-in e por ignorar o atalho com modificadores extras (Alt/Shift) e repetições de tecla.
- Listas muito grandes sem virtualização: o filtro interno é síncrono e a lista rola; consumidores com milhares de itens devem pré-filtrar os grupos. Registrado como limite, fora do escopo.
- Item recente que some dos grupos (rota removida): recentes sem correspondência são ignorados na exibição, sem erro.
