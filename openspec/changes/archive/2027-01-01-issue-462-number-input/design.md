## Context

Não há entrada numérica/monetária no catálogo: a demo compõe `AdsInputGroup` + `AdsInput` de texto para exibir `R$`, e o `AdsMaskedInput` (subpath opcional com peer `react-imask`) é genérico. O `AdsProvider` (#465) já fornece locale e o `AdsDatePicker` é o precedente de campo com draft, commit no blur/Enter, `name` oculto e reset nativo.

## Decisions

- **Valor numérico, vazio é `null`.** `value`/`defaultValue` são `number | null` e `onValueChange` emite a cada edição válida e no commit; limpar o campo emite `null`, nunca `0` nem `NaN`.
- **Percentual como fração.** Alinhado ao `Intl.NumberFormat` (`0.15` → `15%`): quem já formata com `Intl` não converte nada. A edição acontece em pontos percentuais (o texto exibido sem o `%`), e a decisão fica documentada na prop, na story e no catálogo.
- **Draft livre, commit no blur/Enter.** Ao focar, o texto perde símbolo e milhar (com as casas mínimas do formato); durante a edição não há máscara nem limite. O parser aceita vírgula ou ponto (o último, quando ambos aparecem; separador de milhar do locale só vira decimal quando não forma agrupamento válido, ex. `1234.56` em pt-BR), símbolo de moeda, `%`, espaços e milhar colados. No commit, arredonda às casas máximas do formato e limita a `min`/`max`/`allowNegative`; texto inválido marca `aria-invalid` durante a edição e o commit restaura o valor do foco.
- **Clamp só no commit.** Limitar durante a digitação impediria estados intermediários legítimos (apagar para redigitar, passar do máximo e corrigir); o limite vale para o valor consolidado, como no `AdsDatePicker` com `min`/`max`.
- **Sem steppers visuais.** Botões +/− inflam layout, labels e foco para um ganho pequeno em campo monetário; as setas ↑/↓ com `step` (Shift ×10) e `role="spinbutton"` cobrem o ajuste por teclado e leitor de tela. Quantidade com stepper visual pode ser composição futura com `AdsInputGroup`.
- **Sem labels próprias.** O componente não tem texto de interface próprio (sem steppers), então não entra chave nova em `AdsLabels`; só o locale vem do `AdsProvider`, com override local vencendo.
- **`name` envia o valor bruto.** Campo oculto com `String(value)` (vazio quando `null`), mesmo padrão do `AdsDatePicker`, para o formulário receber número e não texto formatado.
- **Configuração inválida não quebra a tela.** Código de moeda inválido cai para BRL, casas decimais são limitadas a 0–20 com mínimo nunca acima do máximo, e locale inválido cai para pt-BR via `resolveLocale` existente.

## Alternatives considered

- **Máscara durante a digitação (estilo IMask numérico):** rejeitada; duplicaria o `AdsMaskedInput` e prenderia o caret. Formatar no commit é o padrão de campos monetários acessíveis.
- **Percentual em pontos (15 = 15%):** rejeitada por divergir do `Intl` e de bibliotecas de formatação; a fração é o contrato menos surpreendente para quem consome.
- **`type="number"` nativo:** rejeitada; não formata moeda/percentual, varia por navegador e aceita notação científica.
- **Steppers visuais:** fora do escopo, ver decisão acima.

## Risks

- Ambiguidade de separador (`1.234` em pt-BR é milhar, não decimal): mitigada seguindo o locale e documentando a regra; o blur reformata e mostra o valor interpretado.
- Arredondamento binário (`1.005`): mitigado com deslocamento em string antes do `Math.round`.
- Valor controlado que o pai rejeita: o draft mostra a edição até o blur, quando o texto volta ao valor da prop, como nos demais campos com draft.
