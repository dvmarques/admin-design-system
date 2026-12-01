# dashboard-panel-grid Specification

## Purpose

Fornece o grid responsivo de painéis de dashboard com painéis de largura variável.

## Requirements

### Requirement: Grid organiza painéis de largura variável

O sistema MUST fornecer `AdsDashboardGrid` e `AdsDashboardPanel` em `@dvmarques/admin-ds-admin`. O painel MUST aceitar `span` de 1 a 4 colunas e MUST renderizar uma `section` nomeada pelo seu título, com nível de heading configurável.

#### Scenario: Painel ocupa várias colunas

- **WHEN** um painel recebe `span` igual a 2
- **THEN** ele declara ocupar duas colunas quando o grid tiver colunas suficientes

#### Scenario: Painel tem nome acessível

- **WHEN** um painel é renderizado com título
- **THEN** a região é identificável pelo título e o heading usa o nível configurado

### Requirement: Layout responsivo preserva a ordem de leitura

O grid MUST adaptar o número de colunas à largura disponível do próprio grid (container query), e não à largura da viewport, e MUST NOT reordenar painéis visualmente, de modo que a ordem do DOM coincida com a ordem visual e de foco. O CSS MUST ser utilizável sem Tailwind na aplicação consumidora.

#### Scenario: Grid estreito

- **WHEN** a largura disponível do grid é estreita
- **THEN** os painéis são empilhados em uma coluna na ordem do DOM

#### Scenario: Grid estreito em viewport larga

- **WHEN** o grid ocupa uma área estreita de uma viewport larga, como ao lado de uma sidebar
- **THEN** o número de colunas segue a largura do grid, não a da viewport

#### Scenario: Consumo sem Tailwind

- **WHEN** a aplicação importa `@dvmarques/admin-ds-admin/styles.css`
- **THEN** o CSS distribuído não contém diretivas Tailwind e define as classes do grid e do painel

### Requirement: Padrões de dashboard funcionam com renderização no servidor

`AdsMetricCard`, `AdsDashboardGrid` e `AdsDashboardPanel` MUST renderizar no servidor sem APIs do navegador e MUST hidratar no cliente sem divergência de markup.

#### Scenario: Hidratação

- **WHEN** o markup renderizado no servidor é hidratado no cliente com as mesmas props
- **THEN** a hidratação não emite avisos nem erros e o markup não muda

### Requirement: Grid aceita limite explícito de colunas

O `AdsDashboardGrid` MUST aceitar a prop opcional `columns` com valores 1, 2, 3 ou 4. Sem a prop, MUST preservar classes, markup e comportamento responsivo anterior (1, 2 em 40rem e 4 em 64rem). Com a prop, MUST NOT exceder o limite escolhido nem criar colunas implícitas por causa do span de um painel.

#### Scenario: Três métricas no container

- **WHEN** o grid recebe `columns={3}` e três métricas
- **THEN** apresenta uma coluna abaixo de 40rem, duas a partir de 40rem e três a partir de 48rem, independentemente da viewport

#### Scenario: Span maior que a capacidade

- **WHEN** um painel declara span maior que o número de colunas disponível no grid configurado
- **THEN** ocupa somente as colunas disponíveis, sem criar colunas implícitas

#### Scenario: Demais limites

- **WHEN** o consumidor configura uma, duas ou quatro colunas
- **THEN** o grid respeita o máximo e os breakpoints históricos de 40rem e 64rem

#### Scenario: Temas e acessibilidade

- **WHEN** o grid configurado é renderizado em tema claro ou escuro em Next.js
- **THEN** mantém estados, gap tematizável, nomes acessíveis e ordem visual e de foco igual à ordem do DOM, sem exigir Tailwind ou APIs do navegador
