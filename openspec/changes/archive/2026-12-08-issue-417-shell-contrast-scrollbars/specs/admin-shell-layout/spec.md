## ADDED Requirements

### Requirement: Controle lateral mantém contraste com a superfície do botão

No layout desktop `sidebar-header`, o controle de expandir/recolher MUST usar um par padrão de fundo e texto legível nos temas claro e escuro, independentemente de alterações isoladas nas cores da sidebar. O consumidor MUST poder personalizar o par e o fundo de hover por variáveis CSS públicas. Foco visível, nome acessível, alvo de interação e estado expandido MUST ser preservados.

#### Scenario: Sidebar com fundo personalizado

- **WHEN** o consumidor altera o fundo da sidebar no tema claro ou escuro, com a navegação expandida ou recolhida
- **THEN** a seta mantém o contraste do par semântico padrão, inclusive no hover

#### Scenario: Personalização do botão

- **WHEN** o consumidor configura as cores públicas do botão com um par contrastante
- **THEN** o controle usa as cores correspondentes sem alterar a navegação, o header principal ou seu comportamento por teclado

#### Scenario: Recuperar o visual anterior do botão

- **WHEN** o consumidor define `--ads-sidebar-toggle-background` e `--ads-sidebar-toggle-hover-background` a partir dos tokens `--ads-sidebar-*`
- **THEN** o botão volta a seguir o fundo e o hover personalizados da sidebar, sem mudança de API

#### Scenario: Alto contraste

- **WHEN** o sistema solicita alto contraste ou ativa forced-colors
- **THEN** o controle deixa de depender das cores personalizadas, mantendo foco, nome e acionamento

### Requirement: Barras nativas do shell podem ser personalizadas independentemente

As regiões roláveis desktop da navegação e do main MUST aceitar personalização pública e independente do indicador e do trilho; a navegação MUST oferecer largura discreta opcional. Sem personalização, o shell MUST preservar a aparência e largura nativas. O shell MUST NOT ocultar barras por padrão, substituir a interação nativa ou modificar a rolagem móvel.

#### Scenario: Rolagem simultânea com superfícies personalizadas

- **WHEN** a sidebar e o main excedem a altura disponível e recebem pares contrastantes de cores distintos
- **THEN** as respectivas barras usam os valores configurados nos navegadores compatíveis e cada região continua rolando independentemente

#### Scenario: Cor de barra herdada sem token

- **WHEN** o consumidor define `scrollbar-color` em um ancestral do shell e não define os tokens de barra
- **THEN** a navegação e o main herdam esse valor, e os tokens, quando definidos, prevalecem

#### Scenario: Largura discreta e recolhimento

- **WHEN** a largura `thin` está ativa e a sidebar é recolhida
- **THEN** a marca permanece alinhada ao centro dos ícones da navegação

#### Scenario: Preferências de acessibilidade ou ausência de suporte

- **WHEN** o sistema solicita alto contraste ou forced-colors, ou o navegador não suporta a personalização
- **THEN** a rolagem deixa de aplicar os tokens e usa a aparência nativa (ou o `scrollbar-color` herdado do ancestral), sem impedir teclado, foco ou interação com o indicador

#### Scenario: Uso no Next.js e mobile

- **WHEN** o consumidor importa o CSS compilado sem Tailwind e configura as variáveis do shell
- **THEN** a personalização é aplicada apenas nas regiões desktop e o Drawer móvel mantém o comportamento anterior
