## Context

`components` é o pacote base e `admin` o consome como peer pela entrada pública; o provider precisa morar em `components` para os dois pacotes compartilharem o mesmo contexto. As chaves de labels colidem entre componentes (`trigger`, `loading`, `retry`...), então o override é aninhado por componente: `labels={{ pagination: { nextText: 'Next' }, smartTable: { … } }}`.

## Decisions

- **Contexto bruto x resolvido.** O contexto guarda apenas o que algum provider definiu (`locale`/`density` podem estar ausentes); `useAdsContext` resolve os padrões (`pt-BR`, `comfortable`, `labels: {}`). Isso preserva dois comportamentos atuais sem provider ou sem a prop: `AdsNotificationCenter` formata datas no locale do runtime quando nenhum locale é definido, e `AdsTable`/`AdsSmartTable` herdam a densidade de um ancestral com `data-density` quando nenhum provider define `density`. O contexto bruto (`AdsContext`/`AdsContextState`) é exportado para composição avançada e para o pacote `admin`; o caminho recomendado é o hook.
- **Labels do admin por aumento de tipos.** `components` não conhece os tipos de labels do `admin` (direção de dependência). O pacote `admin` aumenta a interface `AdsLabels` de `@dvmarques/admin-ds-components` com suas chaves (`accountMenu`, `bulkActionBar`, `filterBar`, `notificationCenter`, `organizationSwitcher`, `smartTable`, `stepForm`) e exporta `AdsAdminLabels`; importar qualquer coisa de `@dvmarques/admin-ds-admin` carrega o aumento. Em runtime a mescla é genérica (dois níveis, por chave, ignorando `undefined`), então as chaves do admin funcionam mesmo sem o aumento carregado.
- **Precedência.** Defaults pt-BR do componente < providers (externo → interno, mescla por chave de label) < prop local `labels` (por chave). `locale`/`density`: prop local > provider interno que define > provider externo > padrão atual do componente. Valores `undefined` nunca sobrescrevem um nível anterior.
- **Client Components.** Ler contexto exige fronteira cliente: `AdsTable` (e subcomponentes do mesmo módulo), hoje renderizável no servidor, passa a declarar `'use client'` porque a tarefa exige density do provider na tabela. Filhos continuam podendo ser Server Components por composição; props-função passadas de um Server Component (por exemplo handlers em `containerProps`) passam a exigir fronteira cliente do consumidor, como nos demais componentes interativos. `AdsSparkline` não é migrado: seu contrato de Server Component é testado explicitamente e o ganho seria só o locale do formatador padrão, já coberto pela prop `formatValue`. Os demais componentes migrados já eram cliente. O provider não renderiza DOM próprio.
- **Density também na paginação.** `AdsPagination` já aceita `density`; o padrão global do provider vale para ela como para as tabelas, mantendo tabela e paginação coerentes. A densidade continua afetando só células e controles de paginação, sem mudar formulários.
- **Sem CSS novo.** Nenhuma classe ou token novo: `data-density` e os tokens `--ads-density-*` existentes seguem sendo o mecanismo visual; o provider só define o valor padrão. Temas claro/escuro não mudam.
- **Bundle.** Sem dependências novas. O provider entra no grafo de quem importa os componentes migrados (contexto compartilhado); budgets recalibram só com medição, pela regra de `docs/bundle-measurement.md`.

## Alternatives considered

- Provider no pacote `admin`: deixaria `components` sem acesso ao contexto (dependência invertida) e duplicaria a fundação.
- Labels planos num objeto único: colisões de chave entre componentes tornariam overrides ambíguos.
- Reexportar `AdsProvider` pelo `admin` com props ampliadas: dois pontos de entrada para o mesmo componente e conflito com o registro do catálogo; o aumento de tipos resolve a tipagem sem duplicar a API.
- Wrapper com `data-density` no provider: mudaria o DOM do consumidor e só cobriria densidade, não labels/locale.

## Risks

- Aumento de tipos depende de o consumidor importar o pacote `admin` para tipar as chaves dele; documentado em `docs/integration.md`.
- `AdsTable` como Client Component aumenta a fronteira cliente de páginas que o usavam no servidor; registrado no changelog e para revisão do mantenedor.
