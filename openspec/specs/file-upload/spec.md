# file-upload Specification

## Purpose

Definir o comportamento observável do `AdsFileUpload`: seleção nativa de arquivos, validação local por tipo, tamanho e quantidade, estados acessíveis e integração desacoplada, sem upload HTTP.

## Requirements

### Requirement: Seleção nativa e controlável de arquivos

`AdsFileUpload` MUST permitir selecionar, apresentar e remover arquivos usando o seletor nativo, sem executar upload HTTP e sem depender de diálogo ou roteamento.

#### Scenario: Seleção única

- **WHEN** uma pessoa escolhe um arquivo válido
- **THEN** o controle apresenta nome, tamanho e tipo, e emite `onFilesChange` com o arquivo selecionado

#### Scenario: Seleção múltipla e estado controlado

- **WHEN** `multiple` está ativo e o consumidor fornece `files` e `onFilesChange`
- **THEN** o controle emite a nova lista e respeita o valor fornecido pelo consumidor sem alterar a lista visual por conta própria

#### Scenario: Remover e selecionar o mesmo arquivo

- **WHEN** a pessoa remove um arquivo e reabre o seletor para escolher o mesmo arquivo
- **THEN** o controle aceita a seleção e anuncia o novo estado

#### Scenario: Cancelar o seletor

- **WHEN** a pessoa abre e cancela o seletor nativo sem selecionar arquivo
- **THEN** os arquivos e os callbacks de mudança permanecem inalterados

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

### Requirement: Estados e acessibilidade

O controle MUST expor os estados vazio, selecionado, erro, desabilitado e carregando, com foco visível, controles nativos por teclado, rótulo legível e feedback em tecnologias assistivas.

#### Scenario: Estado vazio e acessibilidade

- **WHEN** o controle é renderizado sem arquivos
- **THEN** o texto de estado vazio é visível e a seleção pode ser acionada por teclado

#### Scenario: Enviando ou desabilitado

- **WHEN** `isLoading` ou `disabled` está ativo
- **THEN** seleção, remoção e limpeza ficam indisponíveis, mantendo metadados legíveis e o estado ocupado acessível

#### Scenario: Temas e viewport estreita

- **WHEN** o controle é renderizado em tema claro/escuro com largura de 320px
- **THEN** nomes longos quebram linha sem rolagem horizontal da página e os controles conservam contraste e foco visível

### Requirement: Integração desacoplada

O Storybook MUST apresentar variantes do controle e o Admin Demo MUST demonstrar seleção e importação simulada por `AdsDialog` e `AdsButton`, sem rede ou dependência de backend.

#### Scenario: Exemplo de importação

- **WHEN** o consumidor seleciona um arquivo válido e confirma o envio na demonstração
- **THEN** a demonstração apresenta feedback de importação simulada, sem fazer requisição HTTP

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
