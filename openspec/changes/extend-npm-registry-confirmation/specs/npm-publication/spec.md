## MODIFIED Requirements

### Requirement: Confirmação temporizada e comprovada após publicação npm

O sistema MUST confirmar a publicação por releituras limitadas do registry, sem presumir sucesso a partir do código de saída do npm publish.

#### Scenario: Propagação superior à janela anterior

- **WHEN** npm publish termina com sucesso, mas a versão só aparece após mais de 150 segundos
- **THEN** a publicação MUST continuar consultando por até 600 segundos e 60 leituras por pacote
- **AND** MUST verificar `name`, `version` e `dist.integrity` antes de avançar

#### Scenario: Diagnóstico seguro da espera

- **WHEN** uma consulta de confirmação retorna ausência ou erro transitório, sucesso ou erro permanente
- **THEN** o processo MUST registrar fase, pacote, versão, tentativa, tempo decorrido e motivo categorizado sem credenciais
- **AND** MUST NOT executar outro npm publish durante a espera

#### Scenario: Janela de propagação esgotada

- **WHEN** a versão não aparece até o deadline ou máximo de tentativas
- **THEN** a execução MUST falhar com fase, pacote, versão, tentativas, tempo decorrido, último motivo e orientação de reconciliação/reexecução
- **AND** MUST NOT publicar o próximo pacote nem declarar sucesso

#### Scenario: Registry retorna versão com integridade divergente

- **WHEN** nome, versão ou `dist.integrity` diverge do artifact aprovado
- **THEN** o processo MUST falhar imediatamente
- **AND** MUST NOT tratar a divergência como atraso transitório

#### Scenario: Limites de tempo e supply chain preservados

- **WHEN** o registry responde lentamente
- **THEN** cada consulta MUST respeitar o timeout por requisição e o tempo restante do deadline
- **AND** o job npm MUST ter timeout finito com margem para os quatro pacotes
- **AND** MUST preservar OIDC, provenance, ausência de tokens npm persistentes e recuperação idempotente
