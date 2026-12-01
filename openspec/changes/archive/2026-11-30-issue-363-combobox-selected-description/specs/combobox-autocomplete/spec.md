## ADDED Requirements

### Requirement: Descrição da opção confirmada no AdsCombobox

O AdsCombobox MUST oferecer `showSelectedDescription` opt-in nos modos input e popover, exibindo a descrição da opção confirmada abaixo do controle quando disponível, sem alterar o DOM ou a aparência padrão.

#### Scenario: Seleção e atualização

- **WHEN** a prop é verdadeira e existe opção confirmada com descrição
- **THEN** a descrição aparece abaixo do controle inclusive com a lista fechada
- **WHEN** options contém uma descrição atualizada para o mesmo value ou a seleção muda
- **THEN** a descrição acompanha a opção atual sem exigir callback adicional

#### Scenario: Ausência de descrição

- **WHEN** a seleção é limpa, o input representa texto livre ou a opção não tem descrição
- **THEN** não há descrição adicional nem referência ARIA órfã
- **WHEN** a prop está ausente ou falsa
- **THEN** a apresentação e o DOM anteriores são preservados

#### Scenario: Acessibilidade e integração

- **WHEN** o controle recebe descrições ou erros externos
- **THEN** a referência à descrição selecionada é composta com as existentes, sem mudar o nome acessível
- **WHEN** o popover usa renderTrigger
- **THEN** triggerProps fornece a relação acessível ao gatilho

#### Scenario: Temas e responsividade

- **WHEN** o campo é usado em temas claro ou escuro, inclusive em um consumidor Next.js com CSS distribuído e espaço estreito
- **THEN** a descrição usa tipografia e cores semânticas, quebra de linha e não modifica o comportamento de foco, seleção, formulário ou posicionamento do overlay
