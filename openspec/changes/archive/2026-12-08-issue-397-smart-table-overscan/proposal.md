## Why

NaN esvazia a janela virtual e Infinity monta todas as linhas, mesmo quando as alturas são válidas. Consumidores precisam de um fallback previsível que preserve a janela, o foco e a seleção.

Perfil Critical: correção de comportamento público de `AdsSmartTable`, sem alterar sua assinatura. O impacto é localizado, mas exige validar compatibilidade e acessibilidade.

## What Changes

- Normalizar o overscan no helper de virtualização, preservando o padrão 6, zero e inteiros válidos.
- Cobrir regressão no helper, componente público e navegador React 19.
- Documentar o contrato na API, Storybook e changelog; demo no padrão; NaN coberto em unitário, componente e SSR.

Fora do escopo: novas props públicas, mudanças de CSS/tokens, outras tabelas e suporte adicional a React 18.

## Capabilities

### Modified Capabilities

- `smart-table`: normalização determinística do overscan sem desativar a virtualização.

## Impact

`packages/admin` (API comportamental de AdsSmartTable), Storybook e demo Next.js como consumidores. Sem dependências novas ou migração.
