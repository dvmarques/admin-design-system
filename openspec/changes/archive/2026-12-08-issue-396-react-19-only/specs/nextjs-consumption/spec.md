## ADDED Requirements

### Requirement: Validação de consumo em React 19

A aplicação de referência e o consumidor Next.js externo MUST validar o contrato de React 19 para os pacotes React, incluindo tipos, CSS distribuído, renderização no servidor e hidratação de componentes interativos.

#### Scenario: Consumo de tarballs em React 19

- **WHEN** o consumidor externo instala os tarballs ADS com React e React DOM 19.x
- **THEN** a instalação, tipos, build, renderização no servidor, CSS e interações após hidratação funcionam nos cenários verificados, sem depender de outra major de React

#### Scenario: Validação de comportamento existente

- **WHEN** os cenários existentes de navegador são executados em React 19
- **THEN** permanecem válidos os contratos de acessibilidade, temas claro/escuro e responsividade já especificados, sem alteração visual intencional
