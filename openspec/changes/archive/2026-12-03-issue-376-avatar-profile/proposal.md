## Why

A issue #376 exige fotos de perfil com borda configurável e tamanho maior sem alterar avatares existentes.

## What Changes

- Adicionar opção pública de borda exclusiva da foto e tamanho de perfil de 192 px.
- Preservar tons, cores livres, tamanhos atuais e fallback, inclusive na troca de origem.
- Propagar a opção de borda aos dois avatares do menu de conta, mantendo suas dimensões compactas.
- Demonstrar e documentar os contratos no Storybook e na Demo.

Fora do escopo: upload, edição de fotos, mudanças de identidade visual ou de navegação do menu.

Perfil **Critical**: mudança de API pública, tokens, CSS distribuído e consumidores.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `avatar`: borda de foto, tamanho de perfil e recuperação de imagem.
- `account-menu`: configuração pública da borda de foto.

## Impact

Tokens, components e admin; Storybook e Demo Next.js como consumidores. Sem novas dependências de runtime. A implementação deverá registrar o efeito público no changelog.
