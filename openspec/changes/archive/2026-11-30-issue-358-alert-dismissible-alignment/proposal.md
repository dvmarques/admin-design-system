## Why

O AdsAlert dismissível sem título desalinha ícone, mensagem e botão fechar, exigindo overrides de margem nas aplicações consumidoras (issue #358).

Perfil **Critical**: altera o layout do CSS distribuído de um componente público, com impacto visual e de compatibilidade no consumidor.

## What Changes

- Centralizar verticalmente ícone, descrição e fechar nos alertas dismissíveis sem título nem ações, nas apresentações compact e callout.
- Manter o alinhamento superior de alertas com título ou ações e dos não dismissíveis.
- Demonstrar mensagem curta com e sem link e regressão de descrição longa com título no Storybook e no Admin Demo.
- Preservar classes públicas, tokens, fechamento, foco, semântica e API TypeScript; registrar a correção no changelog.

Fora do escopo: publicar versão, mudar outros componentes, alterar aplicações consumidoras ou introduzir dependências.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `ads-alert`: alinhamento visual de mensagens inline dismissíveis.

## Impact

- Biblioteca: `@dvmarques/admin-ds-components`, componente `AdsAlert` e CSS compilado.
- Demonstração: Storybook e Admin Demo (Next.js), usando exclusivamente a API pública.
- Consumidores podem dispensar overrides de alinhamento de mensagens curtas; nenhuma nova prop ou token.
