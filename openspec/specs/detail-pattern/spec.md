# detail-pattern Specification

## Purpose

Padrão de página de detalhe do pacote components: pares rótulo/valor semânticos (`AdsDescriptionList`) e timeline de atividade/auditoria acessível (`AdsTimeline`), com densidades e ações por item.

## Requirements

### Requirement: Description list semântica com densidades e ações por item

O sistema SHALL disponibilizar `AdsDescriptionList` e `AdsDescriptionItem` em `@dvmarques/admin-ds-components`, com pares rótulo/valor em semântica `dl`/`dt`/`dd`, densidades, grade responsiva de 1 a 3 colunas, descrição auxiliar, ações por item e `emptyValue` configurável, como Server Components.

#### Scenario: Detalhe de um registro

- **WHEN** a pessoa abre uma página de detalhe com rótulos e valores
- **THEN** cada par é anunciado como termo e definição, na ordem declarada

#### Scenario: Valor vazio e ação por item

- **WHEN** um item não tem valor e outro tem ação de edição
- **THEN** o vazio exibe o símbolo configurado e a ação é alcançável pelo teclado com nome acessível próprio

#### Scenario: Densidade compacta herdada

- **WHEN** a lista está dentro de um ancestral com `data-density="compact"` e sem prop `density`
- **THEN** o espaçamento compacto é aplicado; a prop local, quando informada, vence a herança

#### Scenario: Densidade do ancestral mais próximo

- **WHEN** escopos `data-density` estão aninhados (por exemplo `comfortable` dentro de `compact`) e a lista não informa `density`
- **THEN** vale a densidade do ancestral mais próximo, nos dois componentes; a prop local continua vencendo

#### Scenario: Ações em espaço estreito

- **WHEN** um item tem valor longo e várias ações numa coluna estreita
- **THEN** valor e ações refluem sem overflow horizontal

### Requirement: Timeline de atividade e auditoria acessível

O sistema SHALL disponibilizar `AdsTimeline` e `AdsTimelineItem` como lista ordenada (`ol`/`li`) de eventos. Cada evento MUST aceitar título, descrição, carimbo de tempo (`timestamp` localizado com `dateTime` vira `time` semântico; sem `dateTime`, é texto comum), ator com avatar, badge, ícone ou ponto com tom como marcador, e ações próprias. O marcador MUST ser decorativo para leitores de tela. A timeline MUST aceitar as mesmas densidades da description list e ser Server Component.

#### Scenario: Histórico de auditoria

- **WHEN** a pessoa percorre o histórico de um registro
- **THEN** os eventos são anunciados como itens de lista ordenada, com ator, ação e data legíveis

#### Scenario: Carimbo localizado sem valor de máquina

- **WHEN** um evento informa `timestamp` localizado sem `dateTime`
- **THEN** o carimbo é texto comum, sem elemento `time` com valor de máquina inválido; com `dateTime`, o `time` carrega o valor informado

#### Scenario: Ponto com tom em cores forçadas

- **WHEN** o sistema está em `forced-colors: active`
- **THEN** o ponto de qualquer tom usa cor de sistema, sem depender da cor do tom

#### Scenario: Evento do sistema sem ator

- **WHEN** um evento não tem ator nem ícone
- **THEN** o marcador é um ponto com o tom informado e nenhum texto decorativo é anunciado
