# ads-link Specification

## Purpose

Definir o contrato público, a aparência acessível e o consumo do componente AdsLink para links de texto nativos e composição com roteadores.

## Requirements

### Requirement: Link textual público

O ADS SHALL oferecer `AdsLink` e `AdsLinkProps` pelo entrypoint público de components, com href obrigatório, atributos nativos e ref para uma âncora.

#### Scenario: Link nativo interno ou externo

- **WHEN** o consumidor fornece href e conteúdo, com atributos opcionais
- **THEN** uma âncora com nome acessível, destino e atributos preservados é renderizada sem mudança automática de target.

#### Scenario: Composição com roteador

- **WHEN** o consumidor fornece um componente de roteamento que encaminha atributos e ref à âncora
- **THEN** há uma única âncora com estilos ADS, navegação do roteador e sem dependência de Next.js na biblioteca.

### Requirement: Aparência acessível e tematizável

O link SHALL preservar sublinhado, foco visível, contraste textual WCAG AA de 4,5:1 nas superfícies padrão e listradas dos temas padrão, com tokens de cor personalizáveis.

#### Scenario: Temas e estados

- **WHEN** o link está em uma superfície padrão ou listrada nos temas claro e escuro
- **THEN** texto e hover são legíveis, o sublinhado diferencia o link e o estado visitado pode ser tematizado sem consultar histórico.

#### Scenario: Preferências e teclado

- **WHEN** o usuário navega por Tab ou ativa maior contraste ou cores forçadas
- **THEN** o foco é visível, a ativação por Enter é nativa e a identificação não depende exclusivamente de cor.

### Requirement: Consumo público e demonstração

O ADS SHALL distribuir o CSS do link e oferecer exemplos executáveis em Storybook e Next.js.

#### Scenario: Tabela e texto responsivo

- **WHEN** a aplicação usa o link em texto ou célula de tabela com CSS público em tela estreita
- **THEN** os links mantêm semântica, aparência e quebra de linha natural, com suporte a SSR e hidratação.
