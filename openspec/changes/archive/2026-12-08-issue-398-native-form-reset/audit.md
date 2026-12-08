# Auditoria final — reset nativo (#398)

Base de comparação de orçamento: `develop` `62956ab1` (pós #401/#404). Evidência de comportamento: matriz `e2e/native-form-reset.spec.ts` (15/15 local nos três navegadores), regressões Vitest e CI do HEAD pós-archive registrado em `tasks.md`.

| Controle                  | Evidência final aprovada                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Input / Textarea          | Defaults e valores controlados; associação externa; cancelamento; FormData sem callback de edição no reset.                            |
| Checkbox / Radio / Switch | Reconciliação de `checked` controlado; nativos não controlados seguem o navegador; remontagem ao alternar modo controlado documentada. |
| Select nativo             | Simples e múltiplo; defaults e `value` controlado; cancelamento.                                                                       |
| Select placeholder        | Defaults, controle e associação via `form`; mesmo contrato do ancestral.                                                               |
| OTP                       | Código, slots, FormData, conclusão, cancelamento, `form` externo e proprietário tardio.                                                |
| PasswordInput             | Valor, regras visuais, default e controle; `form` externo na matriz.                                                                   |
| MaskedInput               | Valor formatado, FormData, cancelamento; notificação histórica só no não controlado quando o valor muda.                               |
| MultiSelect               | Chips, consulta, expansão, validade, foco; sem callbacks indevidos.                                                                    |
| Combobox input            | Seleção, texto, FormData, cancelamento e `form` externo.                                                                               |
| Combobox popover          | Seleção e estados transitórios; âncora sem `name`; foco retornado.                                                                     |
| Autocomplete              | Seleção, texto, FormData; invalidação de resposta remota pendente.                                                                     |
| DatePicker                | Data e intervalo canônicos; rascunho inválido descartado; ancestral sem `form`.                                                        |
| TimePicker                | Horário canônico; rascunho parcial; defaults e controle.                                                                               |
| FileUpload                | Lista local, rejeições, `defaultFiles`/`files` controlados; reset sem `onFilesChange`.                                                 |

## Orçamento (medição local pré-CI)

| Métrica                        | `develop` (limites) |             Medição pós-merge | Limite novo |
| ------------------------------ | ------------------: | ----------------------------: | ----------: |
| JS/CSS publicados `components` |           316 400 B | 323 072 B (+6 672 B, ~+2,11%) |   323 400 B |
| Gzip por arquivo `components`  |            94 640 B |  96 429 B (+1 789 B, ~+1,89%) |    96 700 B |
| Cenário `components-public`    |            34 100 B |                      34 095 B |    34 300 B |
| Cenário `admin-public`         |            75 200 B |                      75 308 B |    75 500 B |
