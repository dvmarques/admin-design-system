## MODIFIED Requirements

### Requirement: Cores independentes do Admin Shell por CSS com fallback dinâmico

O Admin Shell MUST permitir sobrescrever cores da sidebar e do header por variáveis CSS públicas específicas, sem mudar tokens globais, props, DOM ou necessidade de recompilação. Sem override, sidebar e header principal MUST usar a superfície elevada do tema, inclusive em alto contraste; os demais papéis MUST manter seus fallbacks semânticos. A variável `--ads-sidebar-active-background` existente MUST continuar funcionando com seu fallback anterior.

#### Scenario: Nenhum override

- **WHEN** uma aplicação importa o CSS do Admin DS sem sobrescritas específicas
- **THEN** sidebar e cabeçalho usam a mesma superfície elevada em light, dark e system; navegação, foco, hover, ativo e textos mantêm seus papéis semânticos

#### Scenario: Alteração global continua sendo herdada

- **WHEN** o consumidor altera `--ads-color-surface-raised` e não fornece `--ads-sidebar-background` nem `--ads-header-background`
- **THEN** a sidebar e o header acompanham o novo valor, sem necessitar recompilar o pacote

#### Scenario: Override específico preserva o restante

- **WHEN** o consumidor fornece `--ads-sidebar-background` e `--ads-sidebar-active-background` apenas no tema claro
- **THEN** somente as superfícies correspondentes da sidebar clara mudam, sem mudar header principal, conteúdo, cards, campos, overlays ou o tema escuro

#### Scenario: Header principal customizado independentemente

- **WHEN** o consumidor define `--ads-header-background`, `--ads-header-border` ou `--ads-header-text`
- **THEN** apenas os papéis correspondentes do header principal são afetados

#### Scenario: Navegação e cabeçalho da sidebar

- **WHEN** o consumidor configura papéis específicos para hover, texto, texto atenuado, seleção, marcador, borda e fundo do cabeçalho
- **THEN** esses estilos usam o override nos estados e variantes relevantes, preservando focos, legibilidade do padrão e contratos ARIA

#### Scenario: Compatibilidade e documentação

- **WHEN** um consumidor usa `--ads-sidebar-active-background` existente ou segue a documentação de tokens públicos
- **THEN** ambos continuam válidos, e os novos nomes, fallback e responsabilidades de contraste estão documentados
