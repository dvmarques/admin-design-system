# Auditoria preliminar — reset nativo

Base: `0237c33e381772c25e56825e487b1f87435f6cfb`. Evidência exclusivamente estática; execução de testes ainda pendente.

| Controle                                     | Evidência no código                                                      | Tratamento                                                                                              |
| -------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| OTP                                          | Estado interno e input controlado, sem reset                             | Correção proposta; regressão unitária e E2E adicionadas                                                 |
| PasswordInput                                | Input nativo e estado separado de força/regras                           | Correção proposta; regressão unitária adicionada                                                        |
| MultiSelect                                  | Listener síncrono sem verificar cancelamento                             | Correção proposta; teste existente adaptado                                                             |
| FileUpload                                   | Lista React e input sem name, esvaziado após seleção                     | Correção proposta para lista no formulário ancestral; submissão continua responsabilidade do consumidor |
| MaskedInput                                  | Listener com timer e emissão de onValueChange no reset                   | Investigar contrato e testes existentes antes de alterar                                                |
| Combobox input / Autocomplete                | Estado de seleção, consulta e resultado remoto sem listener explícito    | Reproduzir e corrigir quando necessário                                                                 |
| Combobox popover                             | Listener somente no não controlado                                       | Investigar cancelamento, associação e estados transitórios                                              |
| DatePicker                                   | Estado de intervalo e rascunho, inputs ocultos                           | Reproduzir reset e serialização                                                                         |
| TimePicker                                   | Selects controlados e rascunho de horário                                | Reproduzir reset, inclusive estado parcial                                                              |
| Select                                       | Elemento nativo ou variante placeholder com listener de reset controlado | Verificar defaultSelected, valor controlado e cancelamento                                              |
| Input / Textarea / Checkbox / Radio / Switch | Elementos HTML e estilos derivados de estados nativos                    | Verificar defaults e controle em navegador                                                              |

O ambiente de trabalho não consegue resolver DNS de github.com ou registry.npmjs.org. O checkout, a execução do CLI OpenSpec 2.2.0 e os testes locais estão bloqueados. Nenhuma hipótese estática equivale a reprodução em navegador.
