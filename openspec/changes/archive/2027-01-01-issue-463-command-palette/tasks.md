## 1. Fundação em admin

- [x] 1.1 `AdsCommandPalette` controlado sobre `AdsDialog`, com grupos/itens de dados, ações extras opcionais e exports públicos com tipos
- [x] 1.2 Filtro interno sem acentos/caixa sobre label, descrição, keywords e grupo, com estado vazio e contagem anunciada
- [x] 1.3 Recentes em memória (dedupe, teto `maxRecents`, par controlado `recentIds`/`onRecentIdsChange`, sem persistência automática)
- [x] 1.4 Teclado combobox/listbox: foco na busca, `aria-activedescendant`, setas com ciclo pulando desabilitados, Home/End, PageUp/PageDown, Enter, Escape/backdrop com retorno de foco e hover sincronizado
- [x] 1.5 Integração opt-in no `AdsAdminShell` (prop `commandPalette`, atalho Ctrl+K/Cmd+K desligável, `AdsAdminShell.CommandPalette`) e labels `commandPalette` via `AdsProvider`/prop local
- [x] 1.7 Correções de revisão: seleção de item só com `href` em caminho único (callbacks uma vez), listbox montada no estado vazio, ids DOM sem colisão para pontuação e recentes controlados normalizados antes do teto na exibição e na emissão da seleção
- [x] 1.6 Testes de filtro, recentes, teclado, seleção (href/handlers/desabilitado), atalho opt-in, shell sem a prop, labels/provider, temas e axe

## 2. Demonstração, documentação e testes

- [x] 2.1 Story da paleta com grupos, ações, recentes e estados
- [x] 2.2 Catálogo do demo em `/catalogo/command-palette` e demo com a paleta ativa no shell sobre a navegação do demo
- [x] 2.3 Docs de integração, inventário visual com inspeção humana pendente e changelog 0.1.9
- [x] 2.4 Snapshot de API atualizado, budgets de bundle recalibrados pela regra e pisos de cobertura pela catraca
- [x] 2.5 E2E de teclado no demo (Ctrl+K, filtro, setas, Enter, Escape)

## 3. Validação

- [x] 3.1 `npm run format`
- [x] 3.2 Lint, typecheck, testes, cobertura, build, `verify:types`, `verify:distribution`, `check:api`, `check:deadcode`, `test:ci`
- [x] 3.3 `openspec validate --all --strict` com a CLI 2.2.0 fixada e nenhuma change ativa ao fim
