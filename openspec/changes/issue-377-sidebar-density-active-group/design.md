## Context

Navigation atualmente usa gap de spacing-6; Group usa details/summary nativo com title e expande o shell ao ser acionado recolhido. A seleção do link usa aria-current=page e tokens semânticos; sidebar-header possui geometria especial de 2,75rem e compensação de scrollbar.

## Goals / Non-Goals

- Reduzir apenas espaços entre controles no desktop recolhido, sem reduzir alvos.
- Igualar o destaque do grupo ao link selecionado no mesmo layout.
- Não inferir rotas, não alterar open nem adicionar persistência ou dependências.

## Decisions

1. Expor collapsedDensity em Navigation, não no Root: limita o efeito à composição pública, sem modificar conteúdo arbitrário. Usar default/compact e marcador de dados interno, sem encaminhar prop ao DOM. Reduzir gaps e espaços entre seções quando aplicável usando escala existente (spacing-2 como referência); preservar min-height de 2,75rem e largura dos alvos, foco e eixo dos ícones.
2. Expor active boolean em NavigationGroup (default false), independente de open. Usar marcador visual interno, não aria-current ou aria-selected. Consumidor atualiza active e aria-current do link ao mudar rota. Preservar comportamento nativo de summary, title e nome acessível explícito se o label oculto não contribuir para o nome.
3. Compartilhar regras de cor, indicador e geometria com link ativo, incluindo compensação de scrollbar e centralização em sidebar-header. Aplicar apenas sob desktop recolhido. No layout standard, igualar ao link do próprio layout, sem alterar sua geometria existente.
4. Manter Client Components existentes, sem acesso a DOM durante SSR; CSS escopado ao shell desktop e tokens existentes, sem Tailwind no consumidor. Build CSS existente distribui as regras. Sem novos tokens públicos ou dependências; impacto limitado a tipos e seletores CSS.
5. Alternativas rejeitadas: detectar aria-current em descendentes via CSS/DOM (retira controle explícito do consumidor); reduzir altura dos alvos (prejudica interação); marcar grupo como página atual (semântica incorreta).

## Risks / Trade-offs

- Regras de especificidade e scrollbar podem deslocar o ícone: comparar bounding boxes, recuo, indicador e foco com link ativo nos dois layouts.
- Densidade pode afetar seções ou mobile inadvertidamente: testar opt-in, default, expansão e mudança de breakpoint.
- Grupo ativo não é grupo aberto: testar estados independentes e atualização de rota sem alterar open.
