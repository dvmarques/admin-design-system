## Why

A issue #462 pede entrada numérica/monetária de verdade: hoje a demo monta o símbolo de moeda na mão com `AdsInputGroup` + `AdsInput` de texto, e o `AdsMaskedInput` é genérico, com peer opcional. Valor, percentual e quantidade são o pão com manteiga de admin brasileiro e merecem componente próprio, sem dependência nova.

## What Changes

- Novo `AdsNumberInput` em `@dvmarques/admin-ds-components`, com `format` `currency` (BRL por padrão), `percent`, `decimal` (padrão) ou `integer`, formatação via `Intl.NumberFormat` e locale do `AdsProvider` com override local, como o `AdsDatePicker`.
- Valor numérico controlado/não controlado (`value`/`defaultValue`: `number | null`, vazio é `null`) e `onValueChange(value: number | null)` a cada edição válida e no commit. Percentual usa a fração do `Intl` (`0.15` exibe `15%`), documentado na API, na story e no catálogo.
- Edição tolerante: ao focar, o texto perde símbolo e milhar; digitação e colagem aceitam vírgula ou ponto, símbolo de moeda, `%`, espaços e separadores de milhar. No blur ou Enter, o valor é arredondado às casas do formato, limitado a `min`/`max` (e a zero com `allowNegative={false}`) e reformatado; texto inválido marca `aria-invalid` e o commit restaura o valor de quando o campo ganhou foco.
- Sem steppers visuais: setas ↑/↓ aplicam `step` (Shift ×10), com `role="spinbutton"` e `aria-valuenow`/`valuemin`/`valuemax`/`valuetext`. O campo compõe com `AdsField`/`AdsInputGroup` como os demais inputs, aceita `ref` como prop e `name` envia o valor bruto numérico em campo oculto, como o `AdsDatePicker`.
- Story, catálogo do demo em `/catalogo/number-input` com exemplo financeiro (moeda, percentual, decimal/inteiro), documentação de integração, inventário visual com inspeção humana pendente, changelog 0.1.8 e snapshot de API atualizados.

Fora do escopo: steppers visuais +/−, máscara durante a digitação (papel do `AdsMaskedInput`, que fica intacto), notação científica e qualquer dependência nova.

## Capabilities

### New Capabilities

- `number-input`: entrada numérica/monetária formatada por locale, com valor numérico, edição tolerante e commit com arredondamento e limites.

### Modified Capabilities

Nenhuma: o componente é aditivo e não altera contratos existentes.

## Impact

Pacote `components` (export novo, sem breaking), demo/catálogo e Storybook com exemplo financeiro, docs de integração e changelog. Budgets de bundle recalibrados pela regra do repo e pisos de cobertura mantidos ou elevados pela catraca.
