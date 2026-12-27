## Why

A issue #465 pede uma fundação de locale e labels: hoje cada componente com textos de interface recebe `labels` local e os poucos usos de `locale` são props pontuais, então uma aplicação em outro idioma (ou com textos próprios) precisa repetir a configuração em cada instância. O mantenedor decidiu o escopo completo: fundação (`AdsProvider`) mais a migração dos labels/locale/density existentes, antes de novos componentes com labels para evitar retrofit.

## What Changes

- Novo `AdsProvider` e hook `useAdsContext` em `components`, com `locale` (padrão `pt-BR`), `labels` (override parcial por componente, mesclado por chave sobre os defaults pt-BR) e `density` (padrão global `comfortable`). Sem provider, o comportamento é idêntico ao atual. Providers aninhados herdam do externo e sobrescrevem parcialmente.
- Migração dos componentes com prop `labels` de textos de interface para ler do contexto, com a prop local vencendo por chave: `AdsDatePicker`, `AdsPagination`, `AdsThemeControl` e `AdsTimePicker` (`components`); `AdsAccountMenu`, `AdsBulkActionBar`, `AdsFilterBar`, `AdsNotificationCenter`, `AdsOrganizationSwitcher`, `AdsSmartTable` e `AdsStepForm` (`admin`, via aumento de tipos de `AdsLabels`).
- `locale` do provider aplicado a `AdsDatePicker`, `AdsFilterBar` e `AdsNotificationCenter`, com prop local vencendo onde ela existe.
- `density` do provider aplicada a `AdsTable`, `AdsSmartTable` e `AdsPagination` quando a prop local não é passada, preservando a herança por `data-density` em ancestral quando nenhum provider define densidade.
- Tipos públicos novos (`AdsProviderProps`, `AdsLabels`, `AdsDensity`, `AdsContextValue`, `AdsContextState`, `AdsAdminLabels`), testes, story, catálogo do demo, documentação de integração, snapshot de API e nota de changelog.

Fora do escopo: traduzir textos que hoje não têm prop `labels` (por exemplo `AdsPasswordInput`, `AdsConfirmDialog`, `AdsBreadcrumb`), `AdsSparkline` (os `labels` são dados da série, não texto de interface, e o formatador padrão pt-BR preserva seu contrato testado de Server Component; `formatValue` continua sendo a saída), tema no provider e qualquer sistema de i18n com catálogos de mensagens — o consumidor continua dono das traduções.

## Capabilities

### New Capabilities

- `ads-provider`: fundação de locale, labels e density com provider, hook e migração dos componentes existentes.

### Modified Capabilities

Nenhuma: defaults pt-BR, props locais e contratos existentes permanecem; a leitura do contexto é aditiva.

## Impact

Pacotes `components` (exports novos; só a raiz `AdsTable` passa a Client Component para ler o contexto, com as partes apresentacionais da tabela permanecendo em Server Components) e `admin` (leitura do contexto, aumento de tipos e fixture de tipos do aumento consumindo só as entradas públicas), catálogo, Storybook e docs. Adição compatível, sem dependências novas; budgets só se a medição exigir, pela regra de `docs/bundle-measurement.md`.
