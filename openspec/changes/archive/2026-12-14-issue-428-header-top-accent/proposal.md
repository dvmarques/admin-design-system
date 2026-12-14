## Why

A issue #428 solicita uma faixa decorativa opcional no topo de `AdsAdminShell.Header`, evitando CSS repetido nos consumidores.

**Perfil Critical:** alteração de API pública e CSS distribuído, com riscos de compatibilidade, geometria e acessibilidade.

## What Changes

- Adicionar a prop opcional `topAccent` ao tipo público `AdsAdminShellHeaderProps`, com cor fornecida pelo consumidor e altura opcional (6 px por padrão).
- Pintar a faixa dentro do header sem alterar dimensões, sombra, borda, sticky, grid ou interação.
- Documentar a composição e migração no README do pacote e demonstrar no Storybook.
- Validar o CSS compilado na aplicação Next.js de demonstração, em uma fixture opt-in, sem alterar a aparência padrão.

Fora do escopo: semântica de ambiente, cores fixas, logos, sidebar e tokens globais.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `admin-shell-layout`: suporte à decoração opcional do header.

## Impact

Pacote `@dvmarques/admin-ds-admin`, tipos públicos e CSS compilado; Storybook, demo, testes e changelog. Sem novas dependências ou alterações obrigatórias em consumidores.
