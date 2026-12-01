## ADDED Requirements

### Requirement: Identidade Graphite no tema escuro

O tema escuro padrão MUST usar superfícies cinza neutras e uma cor primária azul moderada, com papéis distintos para fundo, superfícies, hover, seleção, texto e limites de controles. MUST preservar os valores do tema claro, nomes públicos dos tokens e mecanismos existentes de personalização.

#### Scenario: Consumidor ativa o tema escuro

- **WHEN** uma aplicação Next.js consome o CSS distribuído e ativa o tema escuro explicitamente ou pela preferência do sistema
- **THEN** componentes e overlays usam a paleta Graphite, com superfícies e estados distinguíveis, sem configuração adicional de Tailwind

#### Scenario: Ações e feedback no Graphite

- **WHEN** a aplicação exibe uma ação primária ou estado de sucesso ou erro no tema escuro
- **THEN** o botão usa azul com texto claro, os estados usam cores e fundos próprios e os links mantêm cor legível sobre as superfícies

#### Scenario: Consumidor mantém o tema claro

- **WHEN** o tema claro é aplicado inclusive em um escopo aninhado
- **THEN** os valores anteriores do tema claro e suas sobrescritas continuam disponíveis

#### Scenario: Consumidor personaliza uma região

- **WHEN** a aplicação sobrescreve tokens semânticos ou os overrides públicos de cor do shell
- **THEN** os componentes respeitam a personalização sem recompilação

#### Scenario: Contraste e estados nos dois tamanhos de tela

- **WHEN** a aplicação exibe tabelas, campos e ações em viewport estreita ou desktop, com ou sem maior contraste
- **THEN** texto normal mantém contraste mínimo de 4,5:1, controles e indicadores relevantes mantêm 3:1 e os estados não dependem exclusivamente de cor

#### Scenario: Demonstração administrativa

- **WHEN** a pessoa alterna para o tema escuro na aplicação de referência
- **THEN** a barra lateral usa a superfície padrão do shell sem override da Demo e o catálogo permite inspecionar estados de carregamento, vazio, erro e desabilitado
