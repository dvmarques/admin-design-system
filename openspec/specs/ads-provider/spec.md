# ads-provider Specification

## Purpose

Definir uma única vez, para uma subárvore da aplicação, o locale, os textos de interface e a densidade padrão dos componentes do design system, sem repetir props em cada instância e sem mudar o comportamento de quem não usa o provider — defaults pt-BR, props locais e traduções do consumidor continuam valendo.

## Requirements

### Requirement: Provider de locale, labels e density

O sistema SHALL disponibilizar `AdsProvider` e o hook `useAdsContext` em `@dvmarques/admin-ds-components`, com `locale` (padrão `pt-BR`), `labels` (override parcial por componente) e `density` (`comfortable` ou `compact`, padrão `comfortable`). O provider MUST NOT renderizar DOM próprio e MUST NOT exigir provider para os componentes funcionarem: sem provider, o comportamento SHALL ser idêntico ao anterior, com os defaults pt-BR internos de cada componente.

#### Scenario: Sem provider

- **WHEN** o consumidor renderiza componentes sem `AdsProvider`
- **THEN** textos, locale e densidade são os padrões atuais de cada componente

#### Scenario: Hook sem provider

- **WHEN** um componente do consumidor chama `useAdsContext` sem provider ancestral
- **THEN** recebe `locale` `pt-BR`, `density` `comfortable` e `labels` vazio, sem erro

#### Scenario: Providers aninhados

- **WHEN** um provider interno define apenas parte de `labels` e nenhum `locale`/`density`
- **THEN** ele herda `locale` e `density` do externo e mescla os labels por chave, com o interno vencendo nas chaves que define

### Requirement: Labels por componente com precedência local

Os onze componentes com prop `labels` de textos de interface (quatro em `components`, sete em `admin`) SHALL ler seus textos do provider, mesclados por chave sobre os defaults pt-BR. A prop local `labels` MUST vencer o provider por chave, sem apagar as demais chaves. Valores `undefined` MUST NOT sobrescrever um nível anterior.

#### Scenario: Override parcial no provider

- **WHEN** o provider define apenas uma chave de labels de `AdsDatePicker`, `AdsPagination`, `AdsThemeControl`, `AdsTimePicker`, `AdsAccountMenu`, `AdsBulkActionBar`, `AdsFilterBar`, `AdsNotificationCenter`, `AdsOrganizationSwitcher`, `AdsSmartTable` ou `AdsStepForm`
- **THEN** essa chave usa o texto do provider e as demais mantêm o padrão pt-BR

#### Scenario: Prop local vence por chave

- **WHEN** o provider e a prop local definem chaves diferentes do mesmo componente
- **THEN** cada chave usa o nível mais específico que a define, e a prop local vence nas chaves que ela define

#### Scenario: Tradução parcial da paginação sem nome incompatível

- **WHEN** um provider ou a prop local muda `previousText`/`nextText` da `AdsPagination` sem definir `previous`/`next` no mesmo nível
- **THEN** o nome acessível deriva do texto efetivo (ou preserva um nome herdado que já contém esse texto), sem herdar nome incompatível de nível anterior nem o padrão pt-BR; nomes explícitos no mesmo nível ou na prop local são preservados e, sem override, valem os padrões pt-BR

### Requirement: Locale do provider

`AdsDatePicker`, `AdsFilterBar` e `AdsNotificationCenter` SHALL usar o `locale` do provider quando a prop local `locale` não é passada. A prop local MUST vencer o provider. Sem provider e sem prop local, cada componente MUST manter seu padrão atual, inclusive o formato de data das notificações no locale do runtime.

#### Scenario: Datas no locale do provider

- **WHEN** o provider define `locale="en-US"` e o consumidor renderiza `AdsDatePicker` sem prop `locale`
- **THEN** meses, dias, formato e placeholder seguem `en-US`

#### Scenario: Prop local de locale vence

- **WHEN** o provider define um locale e o componente recebe outro na prop `locale`
- **THEN** o componente usa o locale da prop

### Requirement: Density do provider

`AdsTable`, `AdsSmartTable` e `AdsPagination` SHALL usar a `density` do provider quando a prop local não é passada, e a prop local MUST vencer o provider. Sem provider definindo densidade, a tabela MUST preservar a herança por `data-density` em ancestral e o padrão confortável.

#### Scenario: Tabela compacta pelo provider

- **WHEN** o provider define `density="compact"` e a tabela não recebe a prop
- **THEN** a tabela renderiza `data-density="compact"` e as células usam o espaçamento compacto

#### Scenario: Herança por ancestral preservada

- **WHEN** nenhum provider define `density` e um ancestral tem `data-density="compact"`
- **THEN** a tabela sem prop herda a densidade do ancestral, sem atributo próprio que a sobrescreva

### Requirement: Temas, acessibilidade e consumo

O provider SHALL funcionar nos temas claro e escuro sem CSS novo, preservar nomes acessíveis ao trocar labels e ser demonstrado no Storybook e no catálogo do demo, com consumo por aplicação Next.js apenas pelas entradas públicas dos pacotes. As chaves de labels do pacote `admin` SHALL ser tipadas ao importar `@dvmarques/admin-ds-admin`.

#### Scenario: Catálogo e Storybook

- **WHEN** a pessoa abre o catálogo do demo ou o Storybook
- **THEN** encontra o provider demonstrado com locale, labels e density aplicados a componentes reais

#### Scenario: Labels do admin tipados

- **WHEN** o consumidor importa o pacote `admin` e passa `labels` com chaves de componentes administrativos ao `AdsProvider`
- **THEN** o TypeScript aceita e completa essas chaves com os tipos de labels de cada componente

#### Scenario: Fronteira cliente mínima da tabela

- **WHEN** um Server Component renderiza `AdsTableHead`, `AdsTableBody`, `AdsTableRow`, `AdsTableHeader`, `AdsTableCell` ou `AdsTableCaption`, sozinhos ou como filhos de `AdsTable`
- **THEN** as partes renderizam no servidor, sem fronteira cliente própria; só a raiz `AdsTable` mudou de fronteira (Client Component, para ler a `density` do provider), sem wrapper DOM novo e sem mudar classes, props ou precedência

#### Scenario: Contrato de tipos do aumento verificável

- **WHEN** o consumidor importa `@dvmarques/admin-ds-admin` e passa ao `AdsProvider` labels das sete chaves administrativas, misturados com labels de `components` e com callbacks tipados
- **THEN** o TypeScript aceita os overrides parciais e rejeita grupos/chaves inexistentes e callbacks incompatíveis, conforme fixture de tipos que consome só as entradas públicas e as declarações emitidas no build; sem importar o pacote admin, as chaves administrativas são rejeitadas
