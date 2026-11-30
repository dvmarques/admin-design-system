## Context

Os componentes já consomem os tokens semânticos. O tema escuro é aplicado por atributo ou preferência do sistema, inclusive em portais. O shell tem overrides regionais opcionais com fallback para a superfície elevada.

## Goals / Non-Goals

- Fundo `#18191c`, superfície `#212327`, borda decorativa `#34363b`, texto `#e8e9ec`, texto secundário `#a1a1aa` e primária `#7da2f8`.
- Diferenciar superfícies elevadas, hover, seleção, listras e campos; manter cores de feedback e gráficos.
- Preservar o tema claro, a fonte, a API pública, a seleção de tema e as fronteiras Server/Client.
- Não modificar layout, dependências ou Back Admin.

## Decisions

1. Alterar somente o mapa semântico escuro na fonte dos tokens; o gerador produz CSS para tema explícito e automático. Metadados tipados do tema claro permanecem iguais. Tailwind continua interno e resolve variáveis em tempo de uso.
2. Separar borda decorativa de borda de controle. O tom `#34363b` não delimita controles com contraste suficiente; usar cinza mais claro para limites funcionais. Manter as sobrescritas de maior contraste e feedback verificáveis.
3. Usar azul moderado em ações e seleção, texto escuro sobre botões primários e um fundo neutro distinto no hover. Preservar os tokens de gráfico e validar contraste nas novas superfícies.
4. O shell mantém o fallback público para `surface-raised` (issue #306). Na Demo, usar `--ads-sidebar-background: #111214` no tema escuro para experimentar a barra lateral proposta. Isso evita quebrar consumidores que personalizam `surface-raised`. Documentar o override para consumidores.
5. Alternativa rejeitada: alterar a escala de referência compartilhada, pois mudaria o tema claro. Um tema Graphite adicional exigiria ampliar o contrato de tema sem necessidade. Não adicionar dependências nem alterar APIs React, CSS compilado ou fronteiras SSR.

6. Preservar o contrato de `AdsLoadingText` (#228): o novo contraste base/pico exige 59% de `text-muted` no escuro explícito e automático (4,22:1), mantendo 77% no claro. O teste resolve tanto cores literais quanto referências semânticas.

## Risks / Trade-offs

- Contraste de texto secundário, foco, seleção, bordas funcionais e gráficos deve ser validado por testes de pares e navegador.
- Snapshots escuros podem mudar intencionalmente; comparar imagens antes de atualizar baselines pelo workflow Linux. Não aceitar mudanças no tema claro sem investigação.
- O override da Demo é específico da aplicação; o shell genérico preserva seu fallback.
- Rollback: reverter a mudança de tokens e o override da Demo, sem migração de APIs.
