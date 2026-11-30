## Context

O flex principal usa `items-start` e margens verticais compensatórias no ícone e no botão fechar. A apresentação compact é o padrão; callout aumenta o padding. O corpo aceita ReactNode arbitrário, inclusive links inline.

## Goals / Non-Goals

**Goals:** alinhamento vertical natural de mensagens sem título ou ações, preservação dos contratos públicos, regressão visual e funcional no navegador.

**Non-Goals:** medir texto via JavaScript, alterar tamanho dos ícones, cores, densidade, foco, API ou dependências.

## Decisions

- Usar classes Tailwind literais condicionais: centralizar a linha e remover margens verticais compensatórias somente quando dismissível, sem título e sem ações. Preservar as margens originais nos demais casos, inclusive título com descrição longa. A altura da linha deriva do botão de 2rem, sem altura fixa no conteúdo.
- Aplicar a regra a compact e callout. Mensagens sem título que quebram linha continuam fluidas, com os elementos centrados no corpo; ações mantêm o layout superior para não centralizar o ícone no conjunto de controles.
- Alternativas: CSS específico com seletores estruturais exigiria outra regra distribuída; detectar número de linhas via medição acrescentaria efeitos, riscos na hidratação e complexidade responsiva. O alinhamento flex declarativo evita ambos.
- O componente permanece Client Component por causa de estado e foco; não há nova fronteira nem medição do DOM. Tailwind é interno, compilado para o CSS público; tokens semânticos e classes `ads-alert-icon`, `ads-alert-description` e `ads-alert-close` permanecem estáveis.
- Manter role, nome acessível, alvo de clique, foco visível e retorno de foco; validar em temas claro/escuro e viewport estreita. Links continuam elementos do consumidor, sem dependência de Next.js na biblioteca.
- Sem novos tokens ou dependências; impacto de bundle limitado à lógica condicional e utilitário existente.

## Risks / Trade-offs

- Mensagens sem título muito longas passam a centralizar os elementos em relação ao corpo; conteúdo com ações ou título continua alinhado ao topo.
- Overrides CSS existentes podem continuar interferindo; o consumidor pode removê-los após atualização do pacote.
- Rollback: reverter o commit de implementação, sem migração de dados ou alteração de API. Validar snapshots existentes; regenerar apenas diferenças intencionais e revisadas pelo workflow Linux.
