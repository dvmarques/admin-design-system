# number-input Specification

## Purpose

Disponibilizar entrada numérica e monetária formatada por locale (moeda, percentual, decimal e inteiro), com valor numérico, edição tolerante e commit com arredondamento e limites, para formulários administrativos brasileiros.

## Requirements

### Requirement: Entrada numérica formatada por locale

O sistema SHALL disponibilizar `AdsNumberInput` em `@dvmarques/admin-ds-components`, com formatos `currency` (moeda BRL por padrão), `percent`, `decimal` (padrão) e `integer` formatados via `Intl.NumberFormat`. O locale MUST vir da prop local quando informada, senão do `AdsProvider`, senão pt-BR. O componente MUST compor com `AdsField` e `AdsInputGroup` como os demais inputs, aceitar `ref` como prop para o input nativo e os estados `disabled`, `readOnly`, `required` e de validação.

#### Scenario: Moeda exibida e editada

- **WHEN** um campo `format="currency"` com valor `1234.5` é exibido em pt-BR
- **THEN** o texto é `R$ 1.234,50` e, ao ganhar foco, vira `1234,50` para edição

#### Scenario: Locale do provider e override local

- **WHEN** um `AdsProvider` define `en-US` e um campo define `locale="pt-BR"`
- **THEN** os demais campos formatam em en-US e o campo com override formata em pt-BR

### Requirement: Valor numérico e percentual como fração

O valor MUST ser `number | null` em `value`/`defaultValue`, com vazio representado por `null`, e `onValueChange` MUST emitir o valor numérico a cada edição válida e no commit. Com `format="percent"`, o valor MUST ser a fração do `Intl.NumberFormat`: `0.15` exibe `15%` e digitar `20` emite `0.2`. Com `name`, o formulário MUST receber o valor bruto numérico em campo oculto, vazio quando `null`.

#### Scenario: Esvaziar o campo

- **WHEN** a pessoa apaga todo o texto de um campo com valor
- **THEN** `onValueChange` emite `null` e o campo permanece vazio após o blur

#### Scenario: Percentual editado em pontos

- **WHEN** um campo percentual com valor `0.15` ganha foco e a pessoa digita `20,5`
- **THEN** o texto editável inicial é `15`, `onValueChange` emite `0.205` e o blur exibe `20,5%` com as casas configuradas

### Requirement: Edição tolerante e commit com limites

Durante a edição, o texto MUST ser livre, sem máscara nem limite, mas a gramática MUST ser estrita: só dígitos, separadores, um sinal, o símbolo/código da moeda configurada, `%` no percentual e espaços nas bordas; qualquer outro caractere MUST invalidar o texto inteiro, sem remoção silenciosa. O separador decimal do locale MUST aparecer no máximo uma vez; o de agrupamento MUST formar milhar quando válido e, fora disso, um único separador de agrupamento MUST ser aceito como decimal alternativo.

#### Scenario: Colagem monetária

- **WHEN** a pessoa cola `R$ 1.234.567,89` em um campo de moeda pt-BR
- **THEN** `onValueChange` emite `1234567.89` e o blur exibe o valor formatado

#### Scenario: Commit acima do máximo

- **WHEN** a pessoa digita acima de `max` e sai do campo
- **THEN** o valor emitido no commit é `max` e o texto é reformatado com esse valor

#### Scenario: Texto inválido

- **WHEN** a pessoa substitui o valor por texto sem dígitos e sai do campo
- **THEN** o campo volta a exibir o valor anterior, sem `aria-invalid`

#### Scenario: Caracteres inválidos e separadores repetidos

- **WHEN** a pessoa cola `abc123` ou digita `1,2,3` em pt-BR e confirma com Enter ou blur
- **THEN** nenhum valor parcial é emitido, o campo restaura o valor de quando ganhou foco e texto, valor e campo oculto concordam

#### Scenario: Precedência do agrupamento

- **WHEN** a pessoa digita `1.234` em pt-BR
- **THEN** o valor emitido é `1234`, pois o agrupamento de milhar do locale é válido

### Requirement: Commit com arredondamento e limites

No blur ou Enter, o sistema MUST arredondar às casas máximas do formato com halfExpand do `Intl.NumberFormat` (empates para longe de zero, sem `NaN` em valores extremos), limitar a `min`/`max` e a zero quando `allowNegative` é falso, e reformatar. Texto inválido MUST marcar `aria-invalid` e o commit MUST restaurar o valor de quando o campo ganhou foco, com texto, valor e campo oculto em concordância. Com `form`, o campo oculto do `name` MUST pertencer ao mesmo formulário externo.

#### Scenario: Empate negativo e formulário externo

- **WHEN** a pessoa digita `-1,005` em moeda e sai do campo, com `name` e `form` de um formulário externo
- **THEN** o valor commitado é `-1.01`, a exibição é `-R$ 1,01` e o `FormData` do formulário externo recebe `-1.01`

### Requirement: Ajuste por teclado e semântica de spinbutton

O campo MUST expor `role="spinbutton"` com `aria-valuenow`, `aria-valuemin`/`aria-valuemax` quando finitos e `aria-valuetext` formatado. As setas ↑/↓ MUST aplicar `step` (padrão `1`, ou `0.01` em percentual; Shift multiplica por 10) respeitando os limites do commit, e MUST NOT agir com `disabled` ou `readOnly`. O reset nativo do formulário MUST restaurar o `defaultValue` de um campo não controlado.

#### Scenario: Seta para cima em moeda

- **WHEN** um campo de moeda com valor `10` e `step` `0.5` recebe ↑
- **THEN** o valor passa a `10.5` e o texto editável mostra `10,50`
