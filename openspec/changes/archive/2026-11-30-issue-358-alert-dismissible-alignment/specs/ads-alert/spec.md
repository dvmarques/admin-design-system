## ADDED Requirements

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
