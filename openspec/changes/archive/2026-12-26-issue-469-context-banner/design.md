## Context

`AdsAlert` já cobre feedback persistente inline com variantes, ações, fechamento e foco. Faltava a semântica de contexto: aviso que precisa continuar visível enquanto o contexto perigoso durar, e o padrão de permissão.

## Goals / Non-Goals

**Goals:** API enxuta e consistente com `AdsAlert`; não dispensável por padrão; acessibilidade sem roubar foco; padrão de permissão reutilizável sem sistema de permissões.

**Non-Goals:** variante `success`, aparência `callout`, posicionamento fixo/sticky no shell e qualquer regra de autorização.

## Decisions

1. Composição sobre `AdsAlert`, não cópia: `danger` mapeia para os tokens `error` do alerta; `data-context-variant` registra o tom público e as classes `ads-context-banner`/`ads-permission-notice` são os ganchos públicos.
2. `dismissible` opt-in (padrão `false`): homologação e impersonação não podem sumir por um clique. Fechamento controlado/não controlado e retorno de foco vêm do `AdsAlert`.
3. Role segue `AdsAlert` (`danger` = `alert`, demais = `status`), sem mover foco; `role="note"` é a saída documentada para aviso puramente persistente. Alternativa rejeitada: `note` como padrão esconderia a impersonação de quem usa leitor de tela.
4. `AdsPermissionNotice` é um preset fino (título e explicação padrão, botão "Solicitar acesso" secundário) em vez de só uma composição documentada, para o padrão ser consistente entre consumidores. Sem `onRequestAccess`, nenhum botão é renderizado.
5. Client Component (`"use client"`), como `AdsAlert`, por envolver interação de fechamento e ação. Sem CSS novo: reutiliza tokens e utilitários já compilados.

## Risks / Trade-offs

- Dois exports novos aumentam a superfície pública e o bundle; medição e budgets seguem `docs/bundle-measurement.md`.
- `role="alert"` em banner presente a cada página pode anunciar repetidamente; mitigado pela documentação de `role="note"`.

## Orçamento de distribuição

Medição local após `npm run build` e `npm run inspect:packages` (Node 24.22.1): `components` JS/CSS publicados 326.688 B e gzip por arquivo 97.972 B, acima dos limites 324.600/96.950 B pelo componente novo. Limites recalibrados para 326.900/98.200 B (medição + ~200 B de folga, regra de `docs/bundle-measurement.md`). Dist completo (756.661 de 762.897 B) e cenários (`components-public` 34.217 de 34.300 B) permanecem dentro dos limites, sem alteração.
