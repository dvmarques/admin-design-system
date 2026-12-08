## MODIFIED Requirements

### Requirement: Validação configurável e rejeições explícitas

O controle MUST aplicar `accept`, limite de tamanho e de quantidade à seleção local, MUST informar rejeições tipadas e MUST NOT afirmar que a validação do navegador substitui a validação de segurança do servidor.

#### Scenario: Arquivo rejeitado por tipo ou tamanho

- **WHEN** a seleção contém arquivo que não corresponde ao filtro ou excede o tamanho
- **THEN** o arquivo não é aceito, `onReject` informa motivo e nome, e o erro é exibido textualmente

#### Scenario: Quantidade máxima

- **WHEN** a seleção excede a quantidade configurada e não é vetada integralmente
- **THEN** os excedentes são rejeitados e a lista válida não ultrapassa `maxFiles`

#### Scenario: Rejeição parcial

- **WHEN** arquivos válidos e inválidos são escolhidos juntos e não há veto do consumidor
- **THEN** apenas os válidos compõem a seleção, e os inválidos são anunciados

## ADDED Requirements

### Requirement: Validação integral opcional da seleção

`AdsFileUpload` MUST oferecer `shouldAcceptSelection` para inspecionar a seleção integral e vetar sua aceitação antes de emitir mudanças de arquivos, preservando os callbacks de rejeição e o comportamento existente quando a prop não é usada.

#### Scenario: Lote misto com veto

- **WHEN** a seleção contém arquivos válidos, inválidos ou acima dos limites e o callback retorna `false`
- **THEN** o callback recebe todos os arquivos na ordem da seleção, os aceitos localmente e as rejeições tipadas, antes de qualquer `onFilesChange`
- **AND** a seleção anterior permanece intacta, em modo controlado ou interno, e as rejeições locais são informadas por `onReject` e por feedback acessível

#### Scenario: Processamento padrão

- **WHEN** o callback não é fornecido ou não retorna `false`
- **THEN** apenas os arquivos localmente válidos compõem a nova seleção, respeitando os limites e os callbacks atuais

#### Scenario: Todos os arquivos rejeitados

- **WHEN** todos os arquivos de uma seleção não vazia são rejeitados localmente
- **THEN** o callback ainda recebe a seleção integral e todas as rejeições, sem emitir mudança de arquivos

#### Scenario: Veto por regra do consumidor

- **WHEN** o consumidor veta um lote localmente válido e fornece uma mensagem pela prop `error`
- **THEN** a seleção anterior é preservada e o erro é anunciado pelo mecanismo acessível existente, sem inventar rejeições locais

#### Scenario: Cancelamento e bloqueio

- **WHEN** o seletor é cancelado ou o componente está desabilitado ou carregando
- **THEN** o callback de validação não é executado e a seleção permanece inalterada

#### Scenario: Extensão XML explícita e MIME vazio

- **WHEN** o filtro inclui `.xml` e o arquivo possui extensão XML válida, inclusive maiúscula, mas MIME vazio
- **THEN** o arquivo satisfaz o filtro de tipo local; limites de tamanho e quantidade continuam aplicáveis
- **AND** um filtro exclusivamente MIME não aceita um arquivo de MIME vazio e a validação de segurança do servidor permanece necessária

#### Scenario: Integração e aparência

- **WHEN** o componente é usado em um Client Component Next.js ou no Storybook, em tema claro ou escuro e viewport estreita
- **THEN** o novo callback funciona sem alterações de estilos ou tokens e os controles, foco, nomes acessíveis e mensagens mantêm o contrato existente
