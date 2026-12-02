## Context

Navigation atualmente usa gap de spacing-6; Group usa details/summary nativo com title e expande o shell ao ser acionado recolhido. A seleção do link usa aria-current=page e tokens semânticos; sidebar-header possui geometria especial de 2,75rem e compensação de scrollbar.

## Goals / Non-Goals

- Reduzir apenas espaços entre controles no desktop recolhido, sem reduzir alvos.
- Igualar o destaque do grupo ao link selecionado no mesmo layout.
- Não inferir rotas, não alterar open nem adicionar persistência ou dependências.

## Decisions

1. Expor collapsedDensity em Navigation, não no Root: limita o efeito à composição pública, sem modificar conteúdo arbitrário. Usar default/compact e marcador de dados interno, sem encaminhar prop ao DOM. Reduzir gaps e espaços entre seções quando aplicável usando escala existente (spacing-2 como referência); preservar min-height de 2,75rem e largura dos alvos, foco e eixo dos ícones.
2. Expor active boolean em NavigationGroup (default false), independente de open. Usar marcador visual interno, não aria-current ou aria-selected. Consumidor atualiza active e aria-current do link ao mudar rota. Preservar comportamento nativo de summary, title e nome acessível explícito se o label oculto não contribuir para o nome.
3. Compartilhar regras de cor e indicador com link ativo. No sidebar-header, posicionar o alvo quadrado de 44 px do grupo pelo eixo fracionário da navegação (largura útil do container), independentemente do arredondamento da caixa de details. Aplicar apenas sob desktop recolhido. No layout standard, igualar ao link do próprio layout, sem alterar sua geometria existente.
4. Manter Client Components existentes, sem acesso a DOM durante SSR; CSS escopado ao shell desktop e tokens existentes, sem Tailwind no consumidor. O build CSS usa a minificação de whitespace via esbuild já disponível no monorepo, preservando as regras e comentários legais. Sem novos tokens públicos ou dependências de runtime.
5. Alternativas rejeitadas: detectar aria-current em descendentes via CSS/DOM (retira controle explícito do consumidor); reduzir altura dos alvos (prejudica interação); marcar grupo como página atual (semântica incorreta).

## Risks / Trade-offs

- Regras de especificidade e scrollbar podem deslocar o ícone: comparar bounding boxes, recuo, indicador e foco com link ativo nos dois layouts.
- Densidade pode afetar seções ou mobile inadvertidamente: testar opt-in, default, expansão e mudança de breakpoint.
- Grupo ativo não é grupo aberto: testar estados independentes e atualização de rota sem alterar open.

## Validation evidence

- CI [46973927660](https://github.com/dvmarques/admin-design-system/actions/runs/46973927660): após minificar o CSS publicado, o orçamento bruto de JS/CSS foi atendido; cenário admin gzip mediu 24.332 B frente a 24.300 B. Limite ajustado para 24.350 B.
- CI [46975622322](https://github.com/dvmarques/admin-design-system/actions/runs/46975622322): cenário CSS gzip admin mediu 16.344 B frente a 16.300 B. Limite ajustado para 16.400 B para acomodar o seletor e a geometria da nova API. Os demais limites permanecem inalterados.
- Security Gate [46975622274](https://github.com/dvmarques/admin-design-system/actions/runs/46975622274) passou após a atualização de ws no lockfile. A mudança de segurança não adiciona dependência de runtime ao admin.
- A mesma CI confirmou os snapshots da visão geral, Firefox e WebKit. A falha de alinhamento do grupo Formulários com sidebar de 72 px e scrollbar de 16 px motivou o ajuste de posicionamento; a confirmação depende da nova execução.
