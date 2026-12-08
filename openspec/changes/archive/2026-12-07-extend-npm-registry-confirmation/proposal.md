## Why

Issue #375. Na release 0.1.5, o npm aceitou highlighted-code, mas 13 consultas em 150 s retornaram ausência. A disponibilidade posterior não prova a causa (por exemplo, cache).

Perfil **Critical**: alteração no processo de release e supply chain.

## What Changes

- Ampliar a confirmação pós-publicação para 600 s e 60 leituras por pacote, com diagnóstico seguro e backoff limitado.
- Ajustar o timeout do job para comportar as quatro confirmações e a reconciliação final.
- Cobrir propagação tardia, falhas e recuperação com o mesmo artifact.

## Fora do escopo

Não alterar APIs, pacotes, consumidores, Demo, Storybook, tokens, CSS, OIDC, provenance ou a release 0.1.5. A mudança é interna; não exige nota pública de changelog.

## Capabilities

### Modified Capabilities

- `npm-publication`: confirmação temporizada e diagnóstico.
