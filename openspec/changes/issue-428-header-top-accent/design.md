## Context

O header é sticky, isolado, com sombra e borda próprias; o breadcrumb pode suprimir a sombra. No layout sidebar-header ele é um item do grid.

## Goals / Non-Goals

**Goals:** API opt-in, decoração neutra, preservação de dimensões, interação e estilos existentes; suporte a tokens e ambos os temas.

**Non-Goals:** semântica de negócio, paleta fixa, branding lateral ou mudanças de layout.

## Decisions

1. Prop `topAccent?: { color: string; height?: number | string }`. Cor é necessária para ativar a decoração; números representam pixels, strings são comprimentos CSS. Altura padrão 6 px. A prop é consumida pelo React e não repassada ao DOM.
2. Classe modificadora opt-in e pseudo-elemento absoluto, limitado à altura do header, com `pointer-events: none` e atrás dos filhos. Preserva o box-shadow original, inclusive a regra do breadcrumb, e não cria nós ou wrappers. Variáveis CSS privadas transportam os valores; não constituem API adicional. Sem prop, nenhum pseudo-elemento é criado pelo ADS; CSS legado segue funcionando. Ao migrar, remover a decoração antiga para evitar duplicidade ou conflito com o pseudo-elemento.
3. Sem hooks, estado ou nova fronteira Client; o CSS segue o pipeline de distribuição existente, sem Tailwind no consumidor. A faixa não tem semântica, não recebe foco e é ocultada em forced-colors. Informação significativa requer texto separado.
4. Alternativa: CSS público ou box-shadow inset. A prop tipada explicita a ativação; o pseudo-elemento evita substituir a sombra e não depende de concatenar sombras de consumidores.

## Risks / Trade-offs

- CSS de consumidor que usa o mesmo pseudo-elemento pode conflitar somente ao optar pela nova API; documentar migração.
- Alturas grandes podem ocupar a superfície visual: limitar à caixa, manter controles acima e recomendar uma faixa fina.
- Validar geometria e interação em desktop/mobile, layouts standard/sidebar-header, com breadcrumb e em claro/escuro. Sem novas dependências; incremento pequeno no CSS e JS.
- Rollback: remover a prop do consumidor ou reverter a mudança; defaults não se alteram.

## Orçamento de distribuição

A CI [#49388149359](https://github.com/dvmarques/admin-design-system/actions/runs/49388149359) mediu os seguintes valores após a implementação da API:

| Métrica                  | Medido (bytes) | Limite anterior | Novo limite |
| ------------------------ | -------------: | --------------: | ----------: |
| Dist admin completo      |         368816 |          367510 |      368940 |
| JS/CSS publicados        |         174577 |          174500 |      174650 |
| Cenário admin minificado |          75550 |           75500 |       75600 |
| Cenário admin gzip       |          25426 |           25400 |       25450 |
| Cenário CSS minificado   |         110414 |          110100 |      110500 |
| Cenário CSS gzip         |          17119 |           17100 |       17150 |

A nova prop e as regras decorativas justificam a revisão localizada: baseline admin de 335400 bytes, mantendo a tolerância de 10%; demais valores arredondados próximos à medição. O gzip dos artefatos publicados (46966 bytes, teto 47100) permanece inalterado, assim como todos os limites dos demais pacotes e os testes dos gates. Nenhuma dependência nova. A próxima execução deve comprovar os valores com os limites revisados.
