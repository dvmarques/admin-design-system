## ADDED Requirements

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
