## Why

A revisão da issue #409 detectou veto de seleção persistente após reset de AdsFileUpload, incompatibilidade de tipos em AdsStepFormLabels e ausência de E2E dedicado à revisão de etapas.

Perfil Critical: contrato público TypeScript, comportamento acessível e validação assíncrona em dois pacotes.

## What Changes

- Limpar estado interno de veto em reset nativo não cancelado, preservando erros externos e autoridade de props controladas.
- Permitir omissão das duas novas labels de revalidação no tipo público, mantendo defaults internos.
- Exercitar revisão explícita no navegador com fixture Next.js de consumo público, sem regras de negócio.
- Atualizar testes, documentação e changelog; manter React 19 exclusivo.

Fora do escopo: novas dependências, mudanças de tokens, novas APIs, release e suporte React 18.

## Capabilities

### New Capabilities

### Modified Capabilities

- `file-upload`: reset elimina feedback interno de veto.
- `admin-flows`: compatibilidade das labels de revalidação.

## Impact

Bibliotecas: components (AdsFileUpload) e admin (AdsStepFormLabels). Consumidores: admin-demo e Storybook existentes; acrescentar cenário de navegador com CSS público. Não alterar exports, tokens ou dependências.
