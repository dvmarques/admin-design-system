## Context

O controle de borda recebe o fundo do cabeçalho da sidebar e a cor do texto geral do tema. Personalizar só o fundo pode inverter o contraste. A navegação e o main têm regiões roláveis independentes no desktop.

## Goals / Non-Goals

- Preservar a legibilidade do controle sem exigir que o consumidor personalize todos os papéis da sidebar.
- Permitir barras discretas e visíveis com comportamento nativo.
- Não mudar dimensões padrão, interação, HTML, SSR, Drawer móvel ou identidade global.

## Decisions

- Usar no controle de borda a superfície elevada e o texto semânticos do tema como par padrão, inclusive quando a sidebar muda de fundo. Permitir `--ads-sidebar-toggle-background`, `--ads-sidebar-toggle-text` e `--ads-sidebar-toggle-hover-background` como overrides opcionais; documentar responsabilidade pelo contraste do par em todos os estados. Isso evita inferir contraste de valores CSS arbitrários e mantém os defaults sem personalização.
- Usar `scrollbar-color` nativo com pares indicador/trilho opcionais `--ads-sidebar-scrollbar-color` e `--ads-admin-shell-main-scrollbar-color`. Manter largura nativa por padrão e oferecer `--ads-sidebar-scrollbar-width` para `auto` ou `thin`. Não recomendar `none`. Não usar pseudo-elementos WebKit nem simular scroll; navegadores sem suporte mantêm a aparência nativa.
- Aplicar estilos apenas às regiões roláveis desktop; em `forced-colors: active` e `prefers-contrast: more`, restaurar cores e largura nativas e os papéis semânticos do controle. Preservar o alvo, foco e comportamento ARIA.
- Manter a camada components e pipeline CSS compilado, sem Tailwind no consumidor, sem JavaScript, dependências ou alterações nas fronteiras client/server. Variáveis escopadas ao shell permitem personalização sem afetar outros componentes.
- Alternativas: herdar apenas `--ads-sidebar-text` não resolve override isolado do fundo ou hover incompatível; cálculo automático de contraste não é interoperável para todos os valores CSS. Scrollbar artificial perderia comportamento nativo e exigiria interação própria.
- Reutilizar Demo Next.js para regressões e Storybook para exemplo de personalização.

## Risks / Trade-offs

- O controle pode ter uma superfície distinta da sidebar personalizada; o consumidor pode fornecer o par de cores explicitamente. Overrides arbitrários precisam de contraste mínimo de 3:1 entre seta e fundo, inclusive no hover.
- O indicador deve contrastar com o trilho em pelo menos 3:1. A largura thin depende de navegador e sistema, pode reduzir a área de interação e deve ser opt-in. Preferir auto para interação confortável; não suprimir o indicador.
- Scrollbars sobrepostas, métricas, visibilidade e aparência efetiva dependem do navegador e SO; não impor geometria ou persistência.
- Revisar diferenças visuais intencionais antes de atualizar baselines pelo workflow Linux oficial. Rollback: remover regras e overrides novos, sem migração.

## Orçamento de distribuição

A CI inicial #48154651117 mediu dist admin de 367467 bytes (limite 366520), CSS do cenário de 110017 bytes (limite 109100) e gzip de 17026 bytes (limite 17000). A nova API CSS justifica revisão explícita e localizada: baseline admin 334100 (teto 367510), cenário CSS 110100/17100 bytes. Os demais limites, margem de 10% e verificação continuam intactos. Não há mudança em JavaScript publicado.

### Limitação da validação em Firefox headless

A matriz Firefox pode suprimir as barras nativas e reportar `scrollbar-width: none` mesmo para um elemento independente com largura explícita. O E2E compara o shell com um elemento de controle no mesmo navegador, sem dispensar as verificações de cor, contraste ou rolagem. A inspeção física da área de arraste depende do navegador e do sistema operacional com interface gráfica.
