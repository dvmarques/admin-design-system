## MODIFIED Requirements

### Requirement: Indicador e anúncios de revalidação explícita

Etapas sinalizadas por mudança em `validationRevision` MUST usar `labels.requiresRevision` na indicação acessível do passo e `data-state="needs-revision"` no item do indicador, em vez de `labels.upcoming`. `AdsStepFormLabels` MUST expor `requiresRevision` e `revalidate` como propriedades opcionais com padrões em pt-BR, preservando objetos de labels completos do contrato anterior.

#### Scenario: Indicador de etapa explicitamente invalidada

- **WHEN** uma etapa perde a marca de validada porque `validationRevision` mudou
- **THEN** o passo correspondente no indicador usa `data-state="needs-revision"` e o rótulo oculto baseado em `labels.requiresRevision`

#### Scenario: Solicitação de retorno com consumidor controlado

- **WHEN** Próxima ou Confirmar encontram uma etapa anterior explicitamente invalidada e o consumidor atualiza `activeStepId` para o id solicitado
- **THEN** a região `role="status"` anuncia `labels.revalidate` seguido do anúncio da etapa de destino (`labels.stepAnnouncement`), na mesma ordem, antes da pintura

#### Scenario: Solicitação de retorno sem mudança imediata de etapa

- **WHEN** Próxima ou Confirmar solicitam retorno via `onActiveStepChange` e `activeStepId` permanece na etapa atual até o próximo render do consumidor
- **THEN** `labels.revalidate` permanece anunciado em `role="status"` sem ser substituído pelo anúncio da etapa ativa anterior

#### Scenario: Compatibilidade de labels

- **WHEN** o consumidor usa um objeto de labels completo anterior à introdução de validationRevision
- **THEN** o objeto continua compatível com AdsStepFormLabels e os textos de revalidação usam os defaults; personalizações explícitas continuam válidas
