# context-banner Specification

## Purpose

Sinalizar contexto perigoso ou restritivo (ambiente de homologação, impersonação, somente leitura) com um banner persistente e explicar ações bloqueadas por falta de permissão, sem definir modelo de permissões — quem pode fazer o quê e o efeito de solicitar acesso são responsabilidade do consumidor.

## Requirements

### Requirement: Banner persistente de contexto

O sistema SHALL disponibilizar `AdsContextBanner` com variantes `info`, `warning` e `danger`, título, descrição, ações e ícone opcionais, reutilizando os tokens e o comportamento de `AdsAlert`. O banner MUST NOT ser dispensável por padrão e MUST NOT mover o foco ao aparecer.

#### Scenario: Ambiente de homologação

- **WHEN** o consumidor renderiza o banner sem variante
- **THEN** ele aparece como aviso persistente (`warning`, `role="status"`), sem botão de fechar

#### Scenario: Impersonação com saída

- **WHEN** o consumidor renderiza `variant="danger"` com uma ação de sair
- **THEN** o banner usa `role="alert"`, os tokens de perigo e a ação permanece acionável por teclado

#### Scenario: Fechamento opt-in

- **WHEN** o consumidor habilita `dismissible`
- **THEN** fechar segue o contrato controlado/não controlado e o retorno de foco de `AdsAlert`

#### Scenario: Aviso puramente persistente

- **WHEN** o consumidor passa `role="note"`
- **THEN** o banner não é anunciado como região live

### Requirement: Padrão de permissão

O sistema SHALL disponibilizar `AdsPermissionNotice` que explica a ação bloqueada por falta de permissão e, quando `onRequestAccess` é informado, oferece solicitar acesso. O sistema MUST NOT decidir permissões nem o efeito da solicitação.

#### Scenario: Solicitar acesso

- **WHEN** o consumidor informa `onRequestAccess` e a pessoa ativa "Solicitar acesso"
- **THEN** o callback é chamado uma vez e nenhum botão de fechar é exibido

#### Scenario: Sem canal de solicitação

- **WHEN** o consumidor não informa `onRequestAccess`
- **THEN** apenas a explicação é exibida, sem botão de solicitação

### Requirement: Temas e consumo

O sistema SHALL oferecer cores semânticas via tokens nos temas claro e escuro, responsividade e compatibilidade com o CSS distribuído e aplicação Next.js, com exemplos no Storybook e no catálogo do demo.

#### Scenario: Catálogo e Storybook

- **WHEN** a pessoa abre o catálogo do demo ou o Storybook
- **THEN** encontra homologação, impersonação, somente leitura e o padrão de permissão demonstrados
