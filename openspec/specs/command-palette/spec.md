# command-palette Specification

## Purpose

Paleta de comandos (Ctrl+K) do pacote admin: busca de rotas e ações alimentada pela navegação estruturada do consumidor, recentes em memória e navegação por teclado acessível, integrada de forma opt-in ao `AdsAdminShell`.

## Requirements

### Requirement: Paleta de comandos controlada com grupos e ações

O sistema SHALL disponibilizar `AdsCommandPalette` em `@dvmarques/admin-ds-admin`, diálogo modal controlado por `open`/`onOpenChange`, com grupos de itens de dados e ações extras opcionais como grupo próprio. Selecionar MUST chamar os `onSelect` informados e fechar; item com `href` sem handlers MUST navegar pelo link nativo; desabilitado MUST NOT ser selecionável. O pacote MUST NOT conhecer o roteador.

#### Scenario: Selecionar uma rota pelo teclado

- **WHEN** a paleta está aberta, a pessoa filtra por parte do nome de uma rota e pressiona Enter no item ativo
- **THEN** o `onSelect` correspondente é chamado, a paleta fecha e o foco retorna ao elemento que a abriu

#### Scenario: Item só com href selecionado uma vez

- **WHEN** a pessoa pressiona Enter ou clica num item com `href` e sem handlers
- **THEN** a navegação pelo link nativo acontece e cada callback de seleção, recentes e fechamento é chamado exatamente uma vez

#### Scenario: Item desabilitado

- **WHEN** um item está desabilitado
- **THEN** ele é exibido como indisponível, as setas o pulam e clique ou Enter não o selecionam

### Requirement: Busca tolerante e estado vazio

A busca MUST filtrar os itens sem distinguir acentos nem caixa, casando todos os termos digitados contra label, descrição, keywords e nome do grupo, preservando a ordem declarada. Sem correspondências, o sistema MUST exibir o estado vazio com texto próprio. A contagem de resultados MUST ser anunciada em região polida para leitores de tela.

#### Scenario: Busca sem acento

- **WHEN** a pessoa digita `configuracoes` e existe um item "Configurações"
- **THEN** o item aparece nos resultados

#### Scenario: Nenhum resultado

- **WHEN** a busca não casa com nenhum item
- **THEN** a paleta exibe o texto de estado vazio fora da listbox, que segue montada e referenciada por `aria-controls` com `aria-expanded`, e Enter não seleciona nada

### Requirement: Recentes em memória

Sem texto de busca, o sistema MUST exibir primeiro os itens selecionados recentemente (mais recente primeiro, sem duplicar, até `maxRecents`), seguidos dos grupos. Recentes MUST viver apenas em memória, sem persistência automática; `recentIds`/`onRecentIdsChange` MUST permitir ao consumidor controlar a lista. Recente sem item correspondente nos grupos MUST ser ignorado sem erro.

#### Scenario: Recentes controlados com duplicatas

- **WHEN** `recentIds` traz duplicatas, ids ausentes ou desabilitados
- **THEN** a lista é normalizada antes do teto, sem opções repetidas e sem gastar vaga do `maxRecents`, e a lista emitida na seleção também é normalizada antes do teto, sem perder recentes válidos exibidos quando o consumidor aplica o callback

#### Scenario: Reabrir após selecionar

- **WHEN** a pessoa seleciona um item, fecha e reabre a paleta sem digitar
- **THEN** o item aparece no grupo de recentes, antes dos demais grupos

### Requirement: Navegação por teclado acessível

A busca MUST receber o foco ao abrir e expor combobox/listbox (`aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-selected`, grupos nomeados). Setas MUST ciclar, Home/End e PageUp/PageDown MUST mover o ativo, que rola para a vista e acompanha o hover. Escape e clique fora MUST fechar devolvendo o foco. Temas e densidade MUST seguir os tokens.

#### Scenario: Ciclo com as setas

- **WHEN** o último item está ativo e a pessoa pressiona ↓
- **THEN** o primeiro item habilitado volta a ficar ativo e é anunciado via `aria-activedescendant`

### Requirement: Integração opt-in no shell com Ctrl+K

`AdsAdminShell` MUST aceitar `commandPalette` opcional, gerenciando abertura e recentes, e registrar Ctrl+K/Cmd+K só quando a prop é informada e `shortcut` não é falso; sem a prop, MUST NOT registrar listener global. `AdsAdminShell.CommandPalette` MUST expor o componente controlado. Labels MUST aceitar override pela chave `commandPalette` do `AdsProvider` e pela prop local.

#### Scenario: Atalho no shell configurado

- **WHEN** o shell recebe `commandPalette` e a pessoa pressiona Ctrl+K (ou Cmd+K) fora de um campo de edição
- **THEN** a paleta abre com o foco na busca e o mesmo atalho a fecha

#### Scenario: Shell sem a prop

- **WHEN** o shell é usado sem `commandPalette`
- **THEN** nenhum atalho é registrado e a renderização é a atual
