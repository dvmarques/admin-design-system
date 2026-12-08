## Context

Controles HTML nativos delegam reset ao navegador; controles compostos podem manter estado React, campos ocultos, rascunhos e mecanismos de máscara. O evento reset é cancelável e precede a ação padrão. A propriedade `form` do controle identifica seu proprietário, inclusive fora da árvore do formulário.

## Goals / Non-Goals

- Preservar o contrato público, a semântica nativa, o foco e a validação; não emitir callbacks de edição por reset.
- Não criar associação HTML ou serialização inédita para controles que não as oferecem. Não mudar estilos, tokens, peers ou dependências.

## Decisions

- Auditar por família: nativos, OTP/senha/máscara, seleção composta, data/hora e arquivos. Distinguir hipótese estática de falha reproduzida.
- Onde necessário, observar o reset do formulário proprietário e verificar cancelamento após a propagação; reconciliar estado e DOM após a ação padrão. Evitar listener global permanente e limpar subscriptions. Reavaliar associação e valores padrão em rerenders.
- Manter autoridade das props controladas; reset não representa edição. Fechar estados transitórios quando apropriado sem alterar foco arbitrariamente. No caso de arquivos, não tentar preencher programaticamente um input nativo com caminhos.
- Alternativas descartadas: remontagem de todos os campos por key (perda de foco/estado e responsabilidade do consumidor) e listener global sem filtro (afeta formulários independentes).
- Manter fronteiras client existentes; sem alteração prevista em SSR, CSS/Tailwind distribuído, tokens, temas ou configuração do consumidor Next.js. O helper e a reconciliação nos controles compostos aumentam levemente o JS/CSS publicados de `@dvmarques/admin-ds-components` (medir com `npm run inspect:packages` no SHA da entrega). Verificar acessibilidade, nomes, validação e responsividade nos exemplos.

## Risks / Trade-offs

- Reset cancelado depois de um listener, associação externa, mudança de defaults, reset repetido e estado React/DOM concorrente exigem testes. Máscara e autocomplete assíncrono precisam reconciliar seus próprios mecanismos.
- Evitar prometer reset de controles sem contrato de formulário; explicitar limites. Rollback por reversão da mudança isolada, sem migração de dados.

- Após integrar `develop` (62956ab1, já com #401 e #404), a medição pós-merge do pacote `components` e os limites ajustados ficam registrados em `docs/bundle-measurement.md` e `audit.md` no SHA final da entrega.
