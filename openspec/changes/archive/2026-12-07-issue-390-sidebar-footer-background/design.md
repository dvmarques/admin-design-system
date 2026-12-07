## Context

No desktop com footer, a sidebar ocupa as três linhas do subgrid, mas, com cabeçalho próprio, a navegação ocupa apenas a segunda linha. A terceira fica transparente e expõe o fundo do shell.

## Goals / Non-Goals

- Manter a cor da navegação na faixa ao lado do footer sem alterar áreas roláveis, bordas ou semântica.
- Não alterar DOM, APIs, superfície do footer ou drawer.

## Decisions

- Pintar a terceira linha vazia com pseudo-elemento CSS somente no desktop `sidebar-header` com footer e cabeçalho da sidebar. Usar o token `--ads-sidebar-background` e fallback `--ads-color-surface-raised`.
- Alternativas: pintar o contêiner inteiro pode duplicar a composição de cores com alpha; estender a navegação alteraria sua área rolável. O pseudo-elemento vazio não cria conteúdo acessível nem captura interação.
- Manter camada de componentes, pipeline CSS e fronteiras client/server existentes; sem novos tokens, dependências, JavaScript ou configuração Tailwind no consumidor.
- Reutilizar a Demo Next.js e o Storybook de footer opcional com cabeçalho próprio.

## Risks / Trade-offs

- Sem cabeçalho, a navegação já ocupa toda a coluna. Restringir o seletor ao caso com cabeçalho e footer evita sobreposição.
- Revisar diferenças visuais intencionais antes de atualizar baselines pelo workflow Linux oficial.
- Rollback: remover a regra localizada; sem migração.
