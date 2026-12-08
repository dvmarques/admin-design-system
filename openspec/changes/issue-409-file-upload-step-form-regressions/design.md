## Context

As PRs #401, #403 e #405 interagem nos contratos de reset e revalidação. A correção deve preservar consumidores React 19 e SSR/hidratação.

## Goals / Non-Goals

- Restaurar feedback interno no reset, sem callbacks artificiais.
- Preservar compatibilidade de objetos de tradução anteriores e defaults de revalidação.
- Verificar em navegador o fluxo assíncrono e acessível.
- Não alterar CSS, tokens, dependências, transporte ou regras de negócio.

## Decisions

1. Limpar o veto no helper de reset existente, em vez de registrar outro listener. Mantém cancelamento e reconciliação pós-ação nativa.
2. Tornar opcionais somente as duas labels adicionadas; usar tipo interno completo para defaults. Alternativa de exigir migração rejeitada: quebra evitável.
3. Usar fixture Next.js com estado controlado, promises resolvidas por ações explícitas e Playwright; evitar sleeps e dependência de backend.
4. Preservar fronteiras Client Components existentes, CSS compilado e personalização por tokens. Não há alterações de Tailwind, estilos ou temas. Validar foco, aria-busy, inert e região de status.

## Risks / Trade-offs

- Corrigir veto sem limpar erro externo; validar reset cancelado e ambos os modos.
- Labels opcionais precisam de fallback interno inclusive quando omitidas; testar o tipo exportado.
- Teste assíncrono deve observar conclusão obsoleta sem falsos positivos.
- Impacto esperado de bundle mínimo, sem dependências; medir pelos gates existentes, sem ajustar limites sem evidência.

Rollback: reverter a PR única antes da release se houver regressão. Sem migração de dados.
