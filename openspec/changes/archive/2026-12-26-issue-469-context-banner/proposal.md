## Why

A issue #469 pede sinalizar contexto perigoso (homologação, impersonação) e explicar ação bloqueada por falta de permissão, sem inventar um sistema de permissões.

## What Changes

- Novo `AdsContextBanner` em `components`: variantes `info`/`warning` (padrão)/`danger`, título, descrição, ações e ícone opcionais, não dispensável por padrão, reutilizando `AdsAlert` (tokens, ícone, fechamento e foco) sem duplicar estilos.
- Novo `AdsPermissionNotice`: preset que explica o bloqueio e oferece solicitar acesso (`onRequestAccess`), com textos padrão em pt-BR substituíveis.
- Testes unitários, story, catálogo do demo, documentação de integração, snapshot de API e nota de changelog.

Fora do escopo: modelo de permissões, decisão de quem pode fazer o quê e o que solicitar acesso dispara — tudo do consumidor.

## Capabilities

### New Capabilities

- `context-banner`: banner persistente de contexto e padrão de permissão.

### Modified Capabilities

Nenhuma.

## Impact

Pacote `components` (exports novos), catálogo, Storybook e docs. Adição compatível, sem dependências novas; budgets só se a medição exigir, pela regra de `docs/bundle-measurement.md`.
