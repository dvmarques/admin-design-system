# Auditoria preliminar — reset nativo

Base: `0237c33e381772c25e56825e487b1f87435f6cfb`. Inventário inicial estático; evidências parciais de CI registradas abaixo.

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

## Evidência de CI — primeira execução Ready

- [CI da develop](https://github.com/dvmarques/admin-design-system/actions/runs/47956039240/job/147106128432), SHA `0237c33e381772c25e56825e487b1f87435f6cfb`: JS/CSS publicados 315.376 B, gzip 94.208 B e dist 723.700 B.
- [CI da PR](https://github.com/dvmarques/admin-design-system/actions/runs/47962830370/job/147129284269), SHA `c47ea032c5319f4e9427e6651dd7ea41eb0cf206`: JS/CSS 317.424 B (+2.048 B, +0,65%) e dist 728.400 B (+4.700 B), após build Linux com Node 24/npm 11.19.1.
- O helper interno e a reconciliação nos quatro controles adicionam comportamento público; o limite anterior tinha apenas 24 B de margem. Ajuste exclusivo de JS/CSS para 317.500 B (76 B acima da medição), mantendo os demais budgets até eventual medição de excesso. O gzip da PR ainda não foi impresso por causa da falha anterior.
- [Política develop](https://github.com/dvmarques/admin-design-system/actions/runs/47962830370/job/147129284205): OpenSpec 2.2.0 strict aprovado no SHA acima. [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47962830370/job/147129283991): Prettier apontou somente o E2E de OTP; formatação ajustada, confirmação no próximo SHA pendente.

## Evidência de CI — segunda execução Ready

- [Artefatos de distribuição](https://github.com/dvmarques/admin-design-system/actions/runs/47963423506/job/147131362339), SHA `7a6f0f334dad724e6ac1d4cbc4b300339420479f`: JS/CSS 317.424 B (limite 317.500 B, aprovado); gzip 94.948 B (+740 B, +0,79% sobre os 94.208 B da develop), acima do limite 94.250 B. Limite ajustado para 95.000 B, 52 B acima da medição, sem alteração dos demais limites.
- [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47963423506/job/147131361946): formatação e lint aprovados; 13 testes Node de orçamento falharam em cascata pela mesma divergência de gzip. As asserções e os gates permanecem inalterados; a correção precisa ser confirmada na próxima CI.
- Firefox, WebKit e Chromium 2/2 aprovados; Chromium 1/2 ainda em execução na consulta. OpenSpec strict e Security Gate aprovados. A auditoria completa por componente ainda está pendente.

## Evidência de CI — terceira execução Ready

- [Artefatos de distribuição](https://github.com/dvmarques/admin-design-system/actions/runs/47964135890/job/147133750582) aprovados no SHA `e6cd4fb64626789d2c62c19149e83b32f91cad6f`, incluindo os orçamentos e peer opcional.
- [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47964135890/job/147133751110): os testes Node passaram; Vitest registrou 1.658 testes aprovados e uma falha de rastreabilidade do catálogo. O snippet versionado de OTP não incluía o formulário de reset já presente na função TSX. Atualizado somente esse snippet com o corpo exato da função, preservando a asserção de igualdade; nova execução pendente.

## Evidência de CI — quarta execução Ready

- [CI verde](https://github.com/dvmarques/admin-design-system/actions/runs/47964908131), SHA `38ec326b6d410ab2d54e09d8b985149e9999317b`: todos os jobs aplicáveis aprovados; validação de release não aplicável à PR.
- [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47964908131/job/147136311610): formato, lint, tipos, builds, geração, testes Node e release, skills, cobertura e 1.659 testes Vitest (90 arquivos) aprovados.
- [Política develop e OpenSpec strict](https://github.com/dvmarques/admin-design-system/actions/runs/47964908131/job/147136311167) aprovados. [Distribuição](https://github.com/dvmarques/admin-design-system/actions/runs/47964908131/job/147136311368) aprovada, incluindo builds das aplicações, output de docs, budgets e peer opcional.
- Matriz E2E integral aprovada: Chromium 310 + 293, Firefox 33 e WebKit 32 testes (668 no total); smoke Next.js externo aprovado no shard Chromium 1/2. [Gate E2E](https://github.com/dvmarques/admin-design-system/actions/runs/47964908131/job/147139161471) aprovado. [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47964908105) aprovado.
- As etapas de CI cobrem as validações agregadas da task 4.1; não houve execução local dos comandos agregadores por indisponibilidade de rede. Revisão do diff e das evidências da entrega parcial realizada. A CI verde comprova os testes existentes e as regressões adicionadas, não a auditoria completa de reset. Tasks 1.2, 2.1–2.3, 3.1–3.2 continuam abertas; critérios de aceite da issue não integralmente atendidos.

## Segunda etapa de implementação — a58055d e extensão Autocomplete

- DatePicker e TimePicker: restauração dos valores controlados ou defaults, descarte dos rascunhos e limpeza dos estados internos. Integração limitada ao formulário ancestral conforme API existente (sem nova prop form).
- Combobox input e popover: restauração da seleção e limpeza de estados transitórios no reset aceito; associação externa preservada quando suportada. Autocomplete: invalidação de buscas obsoletas e restauração da consulta, sem notificação de edição.
- MaskedInput e Select com placeholder passam a usar o helper compartilhado, respeitando cancelamento e associação externa. MaskedInput preserva a notificação de reset não controlado já coberta pelos testes existentes; não equivale a callback de edição indevido.
- Foram escritos testes direcionados para datas, horas, Combobox input/popover, MaskedInput e Autocomplete. Validação da extensão ainda pendente; os budgets serão reavaliados apenas com medições da nova CI.
- Ainda faltam a matriz integral em navegador, cobertura de cancelamento e controle para todos os componentes, controles nativos e atualização completa de documentação e exemplos. Nenhum critério de aceite integral foi marcado.

## CI da extensão — falhas de formatação e orçamento

- [Artefatos](https://github.com/dvmarques/admin-design-system/actions/runs/47966583344/job/147141918891), SHA `0ce5b1fcdb1cc630b90313f5f8a030111b8a9c70`: dist 732.833 B (limite 762.897 B), JS/CSS 319.404 B (+1.980 B sobre a primeira entrega, +4.028 B sobre develop). Limite JS/CSS ajustado para 319.500 B, 96 B acima da medição.
- [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47966583344/job/147141919340): Prettier apontou Autocomplete e Combobox. Ajuste de formatação enviado.
- A inspeção passou a reunir todos os excessos antes de falhar, sem alterar as asserções nem os demais limites. Adicionado teste de múltiplos excessos para evitar ciclos de CI que revelem um orçamento por vez. Gzip e cenários ainda precisam de medição; nenhum limite adicional foi elevado sem evidência.
- Matriz E2E, OpenSpec strict e Security Gate aprovados no SHA acima. Testes unitários da extensão e nova CI ainda pendentes.

## CI da extensão — medição integral dos orçamentos

- [Artefatos de distribuição](https://github.com/dvmarques/admin-design-system/actions/runs/47968423716/job/147148073587), SHA `0ed124e8d500578a6543fcd77db6b3171316ef8d`, Node 24/npm 11.19.1: dist 732.911 B e JS/CSS 319.442 B aprovados. O diagnóstico agregado identificou todos os cinco excessos restantes.
- Gzip de components: 95.284 B (limite 95.000 B); novo limite 95.400 B. Cenário components-public: 34.031/12.127 B (minificado/gzip); limites 34.100/12.200 B. Cenário admin-public: 74.436/25.019 B; limites 74.500/25.100 B. Os valores foram arredondados acima das medições, com os demais budgets preservados. CSS, tokens, highlighted-code e cenário masked-input permaneceram dentro dos limites.
- Prettier ainda apontou Combobox; o callback de reset foi extraído para uma função nomeada, sem alterar a lógica. O formatter local permanece indisponível por DNS; confirmação na CI necessária.
- OpenSpec, Security Gate e todos os jobs E2E aprovados. A nova execução ainda precisa validar as alterações e os testes unitários da extensão.

## CI da extensão — formatação residual

- [Distribuição](https://github.com/dvmarques/admin-design-system/actions/runs/47969748503/job/147152531718) aprovada no SHA `816622a4257667138718f853f7a221fa92c4ec97`, incluindo os cinco budgets ajustados. Política develop e Security Gate também aprovados.
- [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47969748503/job/147152531276) apontou apenas `docs/scenario-budget.json` e `combobox.tsx`. Restaurado o layout original do JSON, preservando os valores medidos; simplificada a expressão de seleção no Combobox.
- Diagnóstico de formatação adicionado à CI: em caso de falha, imprime o diff do formatter no checkout efêmero, preservando a falha do check original. Não altera a branch automaticamente nem desabilita o gate. Remover o diagnóstico temporário após resolver a formatação residual.

## CI da extensão — diff exato do Prettier

- [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47970150080/job/147153970283) apontou exclusivamente os parênteses redundantes na expressão de coalescência em Combobox. Aplicado o diff exato emitido pelo Prettier e removido o diagnóstico temporário da CI.
- [Artefatos](https://github.com/dvmarques/admin-design-system/actions/runs/47970150080/job/147153970267), SHA `a2583c0e606e3b1e88dda7f0651b60b49853c4af`: JS/CSS 319.510 B, 10 B acima do limite 319.500 B. Ajuste restrito para 319.600 B, 90 B acima da medição; todos os demais budgets passaram, inclusive gzip 95.301 B, components-public e admin-public. Nova CI necessária para confirmar os ajustes e executar os testes unitários.

## Matriz final de regressão (implementada, aguardando CI)

- A CI anterior [47970536325](https://github.com/dvmarques/admin-design-system/actions/runs/47970536325) passou no SHA 12ee3de, antes da matriz final.
- `/reset-form` usa exclusivamente APIs públicas, React 19 e CSS distribuído no Next.js. O teste `e2e/native-form-reset.spec.ts` verifica FormData, apresentação visual, validade, cancelamento, isolamento entre dois formulários, foco, callbacks, props controladas atualizadas, data/intervalo e hora parcial, arquivos e rejeições. Inclui temas claro/escuro em 320px com axe. Chromium, Firefox e WebKit incluem a matriz.
- Select nativo simples/múltiplo e Checkbox/Radio/Switch controlados agora reconciliam a seleção após reset; controles nativos não controlados continuam sob o navegador. O helper observa o proprietário real no momento do evento, inclusive associação tardia; Combobox popover usa o botão como âncora mesmo sem name/required.
- Regressões unitárias adicionais: Select controlado simples/múltiplo, proprietário inserido após montagem do OTP, popover sem name e foco. A documentação de integração, limitações, story e changelog registram o contrato e a exceção histórica do MaskedInput.
- Evidência de execução por navegador e validação final permanecem pendentes; não há atualização de snapshots. Não marcar aceite integral sem confirmar a matriz.

- A matriz também verifica cancelamento em modo controlado e usa a lista ARIA de sugestões para selecionar opções sem confundir os Select nativos. Teste unitário adicional cobre defaults, mudanças de props, associação externa, cancelamento e ausência de callbacks dos controles nativos.

## Revisão de fronteiras RSC e validação estrita

- A CI 47972342781 detectou a fronteira server de Select: preservados os módulos de servidor Select e selection-control. A lógica de reset controlado fica nas folhas client internas, e o build verifica ambas as fronteiras. Controles não controlados mantêm elementos HTML nativos, sem JavaScript adicional.
- Requisito OpenSpec reduzido a uma declaração objetiva; cenários separados registram reconciliação assíncrona e notificação histórica do MaskedInput. Aplicado o diff de formatação da CI e revisadas as novas linhas. A matriz de navegador aguarda build e execução.

## CI da matriz final — primeira execução com build aprovado

- [CI 47972746292](https://github.com/dvmarques/admin-design-system/actions/runs/47972746292), SHA `88dad236ab58b49859c9d3945ccbff329ab0b60e`: OpenSpec strict, build, Pages e Security Gate passaram. Prettier indicou apenas Select; aplicado o diff exato do formatter.
- Distribuição: 321.871 B JS/CSS e 96.075 B gzip; admin-public 75.113 B minificado e 25.249 B gzip. Limites correspondentes ajustados para 322.100, 96.200, 75.200 e 25.350 B com base nessas medições. Demais limites preservados.
- Firefox e WebKit: a matriz controlada passou, mas testes de defaults/cancelamento bloquearam em interação direta com inputs visualmente ocultos e axe detectou nome acessível divergente do texto no gatilho de popover do exemplo. A matriz passa a usar teclado (Space) e verifica o estado marcado, além de usar o nome acessível nativo do gatilho. Nenhuma asserção de reset, FormData ou axe foi removida. Aguardar execução integral da matriz e testes unitários antes de marcar aceite.

## Evidência final por família — CI aprovada

SHA de implementação: `c5c936971789333ed37175eb54a7c72f4d7481ec`. [CI 47973213956](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956) concluída com sucesso. A matriz `e2e/native-form-reset.spec.ts` foi executada no Next.js com React 19 e CSS publicado, nos três navegadores; todos os cinco testes da matriz passaram em cada navegador. A evidência abaixo complementa o inventário estático inicial e as regressões unitárias.

| Família | Evidência aprovada de reset |
| --- | --- |
| OTP | Código, caixas, FormData, callback de conclusão, cancelamento, associação externa e proprietário tardio; E2E específico e matriz. |
| PasswordInput | Valor, regra visual, callback, default e prop controlada, associação externa na matriz. |
| MaskedInput | Valor formatado, FormData, cancelamento, associação externa, notificação histórica somente no reset não controlado que altera o valor. |
| MultiSelect | Chips/valores submetidos, consulta, expansão, validade, foco e callbacks após reset. |
| Combobox input/popover | Seleção, texto, FormData e cancelamento; teste unitário de popover sem name e retorno do foco. |
| Autocomplete | Seleção, texto e FormData na matriz; teste unitário invalida resposta remota pendente. |
| DatePicker | Data e intervalo canônicos, rascunho inválido e cancelamento no formulário ancestral. |
| TimePicker | Horário canônico, rascunho parcial, defaults e props controladas. |
| Select | Simples, múltiplo e placeholder; valores controlados, defaults e associação externa da variante placeholder. |
| FileUpload | Lista local, rejeição, defaultFiles e files controlados; sem submissão implícita. |
| Input, Textarea, Checkbox, Radio e Switch | Defaults, valores/checked controlados, associação externa em teste unitário, cancelamento e FormData. |

- [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956/job/147164253691): 91 arquivos e 1.672 testes Vitest aprovados; testes Node, formatação, lint, build, tipos, release e agentes aprovados.
- [Chromium 1/2](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956/job/147164253633): 310 testes aprovados e smoke externo Next.js aprovado. [Chromium 2/2](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956/job/147164253653): 298 aprovados. [Firefox](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956/job/147164253837): 38 aprovados. [WebKit](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956/job/147164253662): 37 aprovados, um skip preexistente de forced-colors não suportado pelo Playwright/WebKit em select-placeholder.spec.ts. Total: 683 E2E aprovados, incluindo 15 execuções da nova matriz. Gate E2E integral aprovado.
- [Distribuição](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956/job/147164253755): Storybook, output, build Next.js, peer opcional e budgets aprovados; components JS/CSS 321.867 B e gzip 96.078 B; admin-public 75.113 B minificado e 25.249 B gzip. [OpenSpec strict](https://github.com/dvmarques/admin-design-system/actions/runs/47973213956/job/147164253213): 74 itens aprovados, zero falhas. Security Gate e Pages também aprovados.
- Revisão do diff: fronteiras RSC verificadas pelo build, nenhum snapshot alterado, sem expansão para React 18. Limites de reconciliação, associação e upload documentados. O diagnóstico temporário de Prettier foi removido após a aprovação; gate original de formatação preservado. A execução agregada local permanece indisponível; as etapas correspondentes da CI foram executadas. Tasks concluídas com evidência da implementação acima; este registro e a retirada do diagnóstico ainda serão submetidos aos checks do novo SHA. Sem archive ou merge.
