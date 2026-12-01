# ads-alert Specification

## Purpose

Exibir feedback persistente inline, distinto do toast temporário, com severidade semântica, ações opcionais, fechamento controlado ou não controlado e acessibilidade adequada para mensagens de formulário e de resultado de operações.

## Requirements

### Requirement: Feedback persistente inline

O sistema SHALL disponibilizar `AdsAlert` inline, sem portal e sem timeout, com variante info, success, warning ou error, e apresentação compact ou callout.

#### Scenario: Feedback de operação

- **WHEN** o consumidor renderiza um alerta de sucesso
- **THEN** título e conteúdo são apresentados no fluxo normal e permanecem até o consumidor removê-los ou o usuário fechá-los

### Requirement: Controle e composição

O sistema SHALL aceitar título opcional, conteúdo e ações arbitrários, ícone padrão substituível ou ocultável, e fechamento opcional controlado ou não controlado.

#### Scenario: Fechar alerta não controlado

- **WHEN** o usuário ativa o botão de fechar com teclado
- **THEN** o alerta deixa de ser exibido e o callback é chamado uma vez

#### Scenario: Fechar alerta controlado

- **WHEN** o usuário aciona fechamento com `open` controlado
- **THEN** o callback é chamado e a visibilidade continua sob responsabilidade do consumidor

### Requirement: Semântica acessível

O sistema SHALL usar `role=alert` para erro urgente e `role=status` para mensagens não urgentes por padrão, oferecer nome acessível ao botão fechar e foco visível.

#### Scenario: Leitor de tela

- **WHEN** um alerta de erro é inserido
- **THEN** o conteúdo é exposto como alerta sem adicionar uma segunda região live redundante

### Requirement: Temas e consumo

O sistema SHALL oferecer cores semânticas via tokens, responsividade, foco e compatibilidade com CSS distribuído e aplicação Next.js.

#### Scenario: Catálogo interativo

- **WHEN** o usuário abre o Admin Demo
- **THEN** consegue testar variantes, aparências, fechamento, ações e mensagens de formulário

#### Scenario: Storybook

- **WHEN** o componente é visualizado no Storybook
- **THEN** seus estados principais e semântica estão demonstrados

### Requirement: Ícone padrão distinto por severidade

O sistema SHALL exibir, por padrão, um ícone distinto para cada variante, de modo que a severidade não dependa apenas de cor, e SHALL permitir substituir ou ocultar o ícone.

#### Scenario: Variantes com ícones diferentes

- **WHEN** alertas `info`, `success`, `warning` e `error` são renderizados sem `icon`
- **THEN** cada um exibe um ícone decorativo diferente dos demais

#### Scenario: Ícone personalizado

- **WHEN** o consumidor informa `icon` com um elemento ou `null`
- **THEN** o ícone padrão é substituído ou omitido

### Requirement: Foco ao fechar

O sistema SHALL preservar o foco do teclado quando o botão de fechar, que possui o foco, dispensa o alerta, movendo-o para `returnFocusRef` ou, na ausência, para o elemento focável vizinho.

#### Scenario: Fechar com o teclado

- **WHEN** o usuário aciona o botão de fechar focado
- **THEN** o foco vai para o destino configurado ou para o próximo elemento focável, e não para o `body`

#### Scenario: Foco não roubado

- **WHEN** o alerta é fechado sem que o botão de fechar tenha o foco
- **THEN** o foco atual do usuário não é alterado

### Requirement: Alinhamento de alerta dismissível sem título

O sistema SHALL alinhar verticalmente o ícone, o conteúdo e o botão fechar em alertas dismissíveis sem título nem ações, em ambas as apresentações, sem exigir CSS do consumidor, preservando classes públicas, tokens, semântica e fechamento acessível.

#### Scenario: Mensagem curta

- **WHEN** um alerta dismissível sem título nem ações é exibido com texto curto, com ou sem link inline
- **THEN** ícone, corpo e botão fechar compartilham o mesmo centro vertical, sem margens verticais que desloquem os controles

#### Scenario: Conteúdo estruturado

- **WHEN** o alerta possui título ou ações, ou não é dismissível
- **THEN** o alinhamento superior existente é preservado, inclusive com descrição longa

#### Scenario: Tema e largura variável

- **WHEN** a mensagem sem título é exibida em tema claro ou escuro, inclusive em largura estreita que exija quebra de linha
- **THEN** o corpo cresce sem recortar o texto, o fechar permanece acessível por teclado e os tokens semânticos continuam aplicados

#### Scenario: Consumo público

- **WHEN** o consumidor Next.js importa o componente e o CSS distribuído
- **THEN** o alinhamento funciona sem Tailwind ou overrides adicionais e os exemplos podem ser consultados no Admin Demo e Storybook
