## ADDED Requirements

### Requirement: Reset nativo do feedback de veto

Após reset nativo não cancelado do formulário, AdsFileUpload MUST limpar o feedback e estado inválido decorrentes de veto ou rejeição interna, restaurar defaults não controlados ou preservar a seleção controlada, sem callbacks de edição. Erros externos MUST permanecer sob autoridade do consumidor.

#### Scenario: Veto seguido de reset

- **WHEN** um lote válido é vetado e o formulário é resetado sem cancelamento
- **THEN** a mensagem interna de veto e seu estado inválido acessível desaparecem sem alterar o contrato de seleção nem disparar callbacks de edição

#### Scenario: Reset cancelado

- **WHEN** o consumidor cancela o evento reset
- **THEN** o veto e a seleção permanecem

#### Scenario: Erro externo

- **WHEN** há erro fornecido por prop e ocorre reset não cancelado
- **THEN** o erro externo permanece enquanto a prop permanecer
