## ADDED Requirements

### Requirement: Header oferece faixa decorativa opcional

O `AdsAdminShell.Header` MUST permitir uma faixa decorativa no topo com cor CSS definida pelo consumidor e altura opcional padrão de 6 px. A faixa MUST permanecer dentro da caixa do header e MUST NOT alterar dimensões, padding, grid, sticky, borda, sombra, semântica, foco ou interação dos filhos. Sem configuração, o comportamento anterior MUST permanecer.

#### Scenario: Header sem configuração

- **WHEN** o consumidor não informa a faixa
- **THEN** o header mantém a aparência, os atributos e a composição anteriores, incluindo personalização via className

#### Scenario: Faixa personalizada em ambos os temas

- **WHEN** o consumidor informa uma cor arbitrária ou um token de tema e uma altura opcional em pixels ou comprimento CSS
- **THEN** a faixa aparece dentro do topo do header nos temas claro e escuro, usando 6 px quando a altura não é informada

#### Scenario: Geometria e interação preservadas

- **WHEN** a faixa é ativada em desktop ou mobile, no layout standard ou sidebar-header, com ou sem breadcrumb
- **THEN** dimensões, posição sticky, alinhamento dos filhos, sombra, borda e áreas de interação permanecem inalterados, sem novo elemento focável

#### Scenario: Consumo e acessibilidade

- **WHEN** uma aplicação Next.js usa os exports e CSS compilado públicos, inclusive com forced-colors
- **THEN** não precisa de configuração Tailwind e a decoração não interfere na leitura assistiva, foco ou acionamento dos controles; em forced-colors a decoração é ocultada
