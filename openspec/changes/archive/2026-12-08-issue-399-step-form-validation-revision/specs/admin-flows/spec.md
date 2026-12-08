## ADDED Requirements

### Requirement: Invalidação explícita de etapas

`AdsStepDefinition` MUST aceitar `validationRevision` opcional, string ou número, comparada por identidade de valor (`Object.is`) entre commits para o mesmo id. A primeira observação MUST estabelecer a base sem invalidar. A mudança MUST invalidar a etapa e as posteriores e MUST NOT cancelar a requisição do consumidor. A etapa ativa permanece controlada pelo consumidor.

#### Scenario: Revisão estável

- **WHEN** o consumidor renderiza novos objetos de etapa com a mesma revisão, ou omite a prop desde o início
- **THEN** as marcas de validação e a validação pendente permanecem intactas

#### Scenario: Edição externa após validar

- **WHEN** a revisão de uma etapa já validada muda
- **THEN** ela e as posteriores perdem as marcas de validação, o indicador não permite saltar adiante sem revalidar e a navegação para trás continua disponível

#### Scenario: Etapa anterior invalidada na confirmação

- **WHEN** a revisão de uma etapa anterior muda enquanto a última está ativa
- **THEN** Confirmar solicita a primeira etapa pendente via `onActiveStepChange`, sem chamar `onSubmit` nem assumir que o consumidor aceitou a navegação

#### Scenario: Resultado externo obsoleto

- **WHEN** uma revisão muda durante uma validação assíncrona de avanço ou confirmação
- **THEN** o formulário deixa o estado de validação pendente e descarta o resultado antigo, inclusive rejeições, sem cancelar a requisição; uma nova tentativa pode validar os dados atuais

#### Scenario: Resultados fora de ordem

- **WHEN** uma nova tentativa começa após uma revisão e a tentativa antiga resolve antes ou depois dela
- **THEN** somente o resultado atual pode alterar o alerta, foco, marca de validação ou navegação

#### Scenario: Alerta ativo e mudança externa

- **WHEN** uma etapa inválida recebe uma nova revisão
- **THEN** ela pode ser revalidada silenciosamente sem avançar ou mover o foco, e resultados silenciosos anteriores são descartados

#### Scenario: SSR e acessibilidade

- **WHEN** a etapa com revisão é renderizada no servidor e hidratada no React 19
- **THEN** a revisão inicial não altera a marcação, foco inicial, tema, responsividade nem as ações por teclado; a invalidação posterior preserva as regiões de anúncio e remove o busy obsoleto

### Requirement: Indicador e anúncios de revalidação explícita

Etapas sinalizadas por mudança em `validationRevision` MUST usar `labels.requiresRevision` na indicação acessível do passo e `data-state="needs-revision"` no item do indicador, em vez de `labels.upcoming`. `AdsStepFormLabels` MUST expor `requiresRevision` e `revalidate` com padrões em pt-BR.

#### Scenario: Indicador de etapa explicitamente invalidada

- **WHEN** uma etapa perde a marca de validada porque `validationRevision` mudou
- **THEN** o passo correspondente no indicador usa `data-state="needs-revision"` e o rótulo oculto baseado em `labels.requiresRevision`

#### Scenario: Solicitação de retorno com consumidor controlado

- **WHEN** Próxima ou Confirmar encontram uma etapa anterior explicitamente invalidada e o consumidor atualiza `activeStepId` para o id solicitado
- **THEN** a região `role="status"` anuncia `labels.revalidate` seguido do anúncio da etapa de destino (`labels.stepAnnouncement`), na mesma ordem, antes da pintura

#### Scenario: Solicitação de retorno sem mudança imediata de etapa

- **WHEN** Próxima ou Confirmar solicitam retorno via `onActiveStepChange` e `activeStepId` permanece na etapa atual até o próximo render do consumidor
- **THEN** `labels.revalidate` permanece anunciado em `role="status"` sem ser substituído pelo anúncio da etapa ativa anterior
