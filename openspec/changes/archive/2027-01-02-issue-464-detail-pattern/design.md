## Contexto

Página de detalhe é composição de leitura: pares rótulo/valor e histórico de eventos. Os dois componentes são exibição pura, então vivem em `components` como Server Components (sem `"use client"`), no padrão do `AdsBadge`; só o avatar do ator é cliente, como já é hoje.

## Decisões

- **Composição em vez de dados**: `AdsDescriptionItem`/`AdsTimelineItem` como filhos, seguindo a orientação do repo e permitindo valor rico (badge, link, avatar) sem API configurável. Ações por item são `ReactNode` do consumidor.
- **Semântica nativa**: `dl > div > dt + dd` (div é válido dentro de `dl`) e `ol > li` na timeline, com `time dateTime` para o carimbo. Nenhum papel ARIA inventado; nome acessível da lista é do consumidor (`aria-label`/`aria-labelledby`).
- **Densidade por CSS**: prop `density` define `data-density` no elemento; sem a prop, vale a herança de ancestral com `data-density` (mesmo contrato da tabela) ou a confortável. Sem ler o `AdsProvider`, o componente continua Server Component.
- **Colunas responsivas**: grade de 1 coluna que abre para `columns` (2 ou 3) em telas largas via CSS; `fullWidth` ocupa a linha inteira.
- **Marcador da timeline**: avatar do ator quando informado, senão ícone, senão ponto com tom de badge; linha conectora em CSS, sem elemento extra no DOM além do marcador decorativo (`aria-hidden`).
- **Sem labels do provider**: não há texto fixo de interface; o valor vazio padrão é o símbolo `—`, trocável via `emptyValue`.

## Riscos

- Budget do pacote `components` sobe com os módulos e o CSS novos; recalibrar pela regra (medição + ~200 B).
- Inspeção visual humana do catálogo fica pendente no inventário, padrão das levas anteriores.
