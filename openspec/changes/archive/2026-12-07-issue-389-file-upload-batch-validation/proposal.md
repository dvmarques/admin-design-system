## Why

A issue #389 exige que aplicações consumidoras possam decidir sobre a seleção integral de arquivos, antes que a seleção parcialmente aceita seja publicada. Hoje a aplicação recebe apenas os aceitos em `onFilesChange`.

Perfil **Critical**: alteração aditiva de API pública, com risco de compatibilidade dos callbacks e do estado controlado.

## What Changes

- Expor `shouldAcceptSelection` e o tipo público `AdsFileSelection` para inspecionar a seleção completa, os aceitos e as rejeições tipadas, com veto síncrono antes do commit.
- Preservar o comportamento existente sem a nova prop, inclusive filtros, rejeições, estados e acessibilidade.
- Documentar a aceitação de XML com MIME vazio quando `.xml` consta em `accept`, sem inferir MIME nem dispensar validação no servidor.
- Adicionar exemplos no Storybook e no Admin Demo, testes unitários e E2E.

Fora do escopo: upload HTTP, validação de conteúdo, regras de negócio, validação assíncrona e alterações visuais.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `file-upload`: decisão sobre a seleção integral antes da atualização dos arquivos.

## Impact

- Biblioteca: `@dvmarques/admin-ds-components`, componente `AdsFileUpload` e tipo exportado `AdsFileSelection`.
- Consumidores: API opcional sem migração obrigatória; aplicações Next.js usam o callback em Client Components.
- Demonstração: Storybook e Admin Demo exercitam o contrato público, sem backend.
- Sem novas dependências, tokens, CSS ou alterações nos demais pacotes.
