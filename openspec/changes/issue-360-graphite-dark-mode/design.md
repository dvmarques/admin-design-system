## Context

Os componentes já consomem os tokens semânticos. O tema escuro é aplicado por atributo ou preferência do sistema, inclusive em portais. O shell tem overrides regionais opcionais com fallback para a superfície elevada.

## Goals / Non-Goals

- Fundo `#18191c`, superfície `#212327`, borda decorativa `#34363b`, texto `#e8e9ec`, texto secundário `#a1a1aa` e primária `#b5c5ff`; botão `#4b67ce` com texto branco.
- Diferenciar superfícies e atualizar sucesso e erro, preservando os gráficos.
- Preservar o tema claro, a fonte, a API pública, a seleção de tema e as fronteiras Server/Client.
- Não modificar layout, dependências ou Back Admin.

## Decisions

1. Alterar os tokens escuros e acrescentar papéis de ação equivalentes no tema claro; o gerador produz CSS para tema explícito e automático. Os valores existentes do tema claro permanecem iguais e os metadados passam a incluir os novos papéis. Tailwind continua interno e resolve variáveis em tempo de uso.
2. Separar borda decorativa de borda de controle. O tom `#34363b` não delimita controles com contraste suficiente; usar cinza mais claro para limites funcionais. Manter as sobrescritas de maior contraste e feedback verificáveis.
3. Separar os papéis do botão primário dos usados por texto e indicadores. No Graphite, botão #4b67ce com texto branco e hover #506bd0, primária #b5c5ff, sucesso #7dd3b0 sobre #153b32 e erro #ffaaa5 sobre #492b31. Personalizações do botão devem sobrescrever os novos papéis de ação.
4. O cabeçalho e a sidebar usam `surface-raised` como fallback, com overrides independentes preservados. A Demo usa os padrões sem sobrescritas; personalizações globais anteriores de `surface` que afetavam o cabeçalho devem migrar para `--ads-header-background` quando desejado.
5. Alternativa rejeitada: alterar a escala de referência compartilhada, pois mudaria o tema claro. Um tema Graphite adicional exigiria ampliar o contrato de tema sem necessidade. Não adicionar dependências nem alterar APIs React, CSS compilado ou fronteiras SSR.

6. Preservar o contrato de `AdsLoadingText` (#228): o novo contraste base/pico exige 59% de `text-muted` no escuro explícito e automático (4,22:1), mantendo 77% no claro. O teste resolve tanto cores literais quanto referências semânticas.

## Risks / Trade-offs

- Contraste de texto secundário, foco, seleção, bordas funcionais e gráficos deve ser validado por testes de pares e navegador.
- Snapshots escuros podem mudar intencionalmente; comparar imagens antes de atualizar baselines pelo workflow Linux. Não aceitar mudanças no tema claro sem investigação.
- A Demo usa o mesmo fallback do shell genérico.
- Rollback: reverter os tokens e a composição da ação primária.
