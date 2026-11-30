## Contexto

O grid atual segue container queries de 40rem e 64rem. Com três métricas, o consumidor precisa sobrescrever CSS interno.

## Decisões

- Expor `columns?: 1 | 2 | 3 | 4` para configurar o máximo, mantendo a escala pública de spans. Valores omitidos preservam markup, classes e breakpoints. O valor 4 também mantém a escala histórica. O modo auto não é necessário para o aceite e poderia confundir quantidade de filhos React com itens renderizados.
- Usar atributo interno no grid de itens somente quando a prop for informada. CSS opt-in escopado, com uma coluna no estreito, até duas em 40rem, três para a opção 3 em 48rem e até quatro em 64rem. Limitar spans dos filhos diretos a cada capacidade.
- Manter SSR sem APIs do navegador, DOM e foco em ordem natural, sem dense ou order. Nenhuma interação, ARIA ou cor nova; os estados, temas e tokens de gap existentes permanecem.
- O CSS é compilado pelo pipeline atual do admin, sem Tailwind no consumidor. Não adicionar dependências ou novo limite de pacote; medir o bundle nos gates existentes.
- Alternativas: auto-fit alteraria o comportamento omitido e poderia colapsar colunas de painéis; ResizeObserver exigiria cliente e hidratação. Container queries preservam o contrato. Rollback no consumidor: omitir a prop.

## Riscos

Verificar limites reais do container, spans sem colunas implícitas, ordem de foco, CSS compilado em navegador e ausência de regressão nos grids existentes.
