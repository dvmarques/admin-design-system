## Context

A marca de validação atual usa ids, eventos change e snapshots de campos nativos. Nenhum deles representa necessariamente o estado externo.

## Goals / Non-Goals

- Sinal explícito declarativo e retrocompatível, sem ref imperativa ou contexto adicional.
- Descarte imediato de resultados após uma revisão efetivamente aplicada.
- Não inferir dependências arbitrárias nem controlar dados, etapa ativa ou requisições.

## Decisions

1. `validationRevision?: string | number` é comparada por `Object.is` por id estável em commits React. A primeira observação é a linha de base; incluir/remover o valor em uma etapa existente conta como mudança. O consumidor usa contador monotônico ou chave semântica estável e altera dados e revisão juntos. Renders com objetos novos e revisão igual não invalidam.
2. A ordem das etapas é a dependência conservadora: uma revisão invalida a etapa e todas as posteriores. Marcas de validação são retiradas e as etapas sinalizadas ficam pendentes de nova validação. Se uma anterior estiver pendente, o indicador não avança; Próxima/Confirmar solicita retorno à primeira pendente via callback, sem mudar a etapa por conta própria. Ações de voltar continuam disponíveis. A confirmação não exige validação de etapas anteriores que nunca foram sinalizadas, preservando o uso controlado.
3. Toda mudança explícita descarta validação pendente (mesmo se de outra etapa), libera busy e não aborta a Promise do consumidor. Tokens distintos protegem validação explícita e silenciosa; respostas antigas não alteram foco, alerta ou navegação. A revisão é observada em efeito de layout após commit, antes de interações posteriores; não há mutação durante render nem acesso ao DOM no servidor.
4. Eventos nativos e snapshots continuam funcionando. Revalidação silenciosa de alerta ativo segue o padrão existente, sem marcar etapas como válidas nem avançar.
5. A UI usa os estados e tokens já existentes. Etapas explicitamente invalidadas usam `labels.requiresRevision` e `data-state="needs-revision"` no indicador; Próxima/Confirmar anuncia `labels.revalidate` e, quando o consumidor aplica `onActiveStepChange`, combina esse texto com o anúncio da etapa de destino em `role="status"`. Nenhuma alteração de CSS/Tailwind, distribuição, fronteira Client/Server ou dependência; sem impacto material esperado no bundle.

Alternativas: ref imperativa exige sincronização extra e não representa estado declarativo; observar identidade de `steps` invalida em renders comuns; grafo de dependências aumenta a complexidade da API. O contador por id evita esses problemas.

## Risks / Trade-offs

- Invalidação conservadora pode exigir nova validação de etapas independentes; consumidores escolhem quando alterar a revisão.
- Mudanças não sinalizadas fora dos campos nativos continuam invisíveis; atualizações batched só são observadas quando efetivamente commitadas.
- Requisições antigas podem continuar com efeitos próprios do consumidor; ele deve cuidar de cancelamento ou deduplicação.
- Rollback: remover a prop dos consumidores restaura o fluxo anterior; reverter a change se necessário.
