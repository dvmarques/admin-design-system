# admin-shell-layout Specification

## Purpose

Fornece a composição estrutural reutilizável de aplicações administrativas com header, sidebar e conteúdo principal sem acoplamento a framework de aplicação, roteador ou domínio.

## Requirements

### Requirement: Shell fornece regiões estruturais explícitas

O sistema MUST fornecer `AdsAdminShell` em `@dvmarques/admin-ds-admin` com regiões públicas para header, sidebar e conteúdo principal. A API MUST permitir composição React arbitrária dentro de cada região e MUST NOT exigir conhecimento de rotas, autenticação, autorização, dados ou domínio da aplicação consumidora.

#### Scenario: Aplicação compõe uma página administrativa

- **WHEN** o consumidor fornece branding e ações no header, navegação na sidebar e conteúdo de página na área principal
- **THEN** o shell organiza essas regiões em uma estrutura administrativa coerente sem interpretar o conteúdo recebido

#### Scenario: Conteúdo usa componentes públicos existentes

- **WHEN** o consumidor usa componentes de `@dvmarques/admin-ds-components` dentro das regiões do shell
- **THEN** a composição funciona apenas por APIs públicas, sem imports internos entre pacotes consumidos pela aplicação

### Requirement: Shell expõe landmarks acessíveis

A composição MUST produzir landmarks estruturais apropriados para header, navegação lateral e conteúdo principal. O conteúdo principal MUST usar semântica `main` no caso padrão, e a navegação lateral MUST poder receber nome acessível configurável.

#### Scenario: Usuário navega por landmarks

- **WHEN** uma tecnologia assistiva enumera as regiões da página
- **THEN** header, navegação e conteúdo principal podem ser identificados e diferenciados semanticamente

### Requirement: Shell respeita tokens e temas públicos

O shell MUST utilizar tokens e CSS distribuído do design system para superfícies, texto, bordas, foco, espaçamento e motion. A aparência MUST permanecer funcional nos temas claro e escuro sem exigir Tailwind na aplicação consumidora.

#### Scenario: Aplicação alterna o tema

- **WHEN** o tema público muda entre claro e escuro
- **THEN** header, sidebar, conteúdo e divisores do shell permanecem legíveis e coerentes com os tokens ativos

### Requirement: Shell permanece extensível sem impor conteúdo de domínio

Header, sidebar e conteúdo MUST aceitar composição arbitrária e o shell MUST NOT criar contratos específicos para usuário, avatar, produto, permissões, notificações ou rotas. Conceitos desse tipo MAY ser compostos pelo consumidor usando componentes públicos. O shell MUST permitir composição opcional de breadcrumb como conteúdo React, sem definir itens ou interpretar rotas.

#### Scenario: Header recebe ações customizadas

- **WHEN** uma aplicação inclui controle de tema, menu de usuário e uma ação própria no header
- **THEN** o shell apresenta o conteúdo recebido sem exigir props específicas para esses conceitos

#### Scenario: Consumidor fornece trilha própria

- **WHEN** a aplicação fornece AdsBreadcrumb pela API pública de Main
- **THEN** o shell apresenta a trilha sem exigir roteador ou modelo de itens e mantém a aplicação responsável pela navegação

### Requirement: Controle de tema do cabeçalho usa a tipografia do design system

`ThemeToggle`, quando composto no cabeçalho de `AdsAdminShell`, MUST usar a família tipográfica pública do design system, mesmo em uma aplicação cujo `body` não define `font-family`, e MUST manter o rótulo em uma única linha.

#### Scenario: Aplicação sem fonte definida no body

- **WHEN** `ThemeToggle` é composto no cabeçalho em uma aplicação cujo `body` não define `font-family`
- **THEN** o botão usa a família tipográfica do design system e mantém o rótulo em uma única linha

#### Scenario: Largura reduzida

- **WHEN** a viewport tem 390px de largura
- **THEN** o rótulo do `ThemeToggle` não é quebrado em várias linhas

### Requirement: Cabeçalho composto com conteúdo responsivo cabe em larguras estreitas

Um cabeçalho de `AdsAdminShell` composto com conteúdo capaz de quebrar linha MUST permanecer dentro da largura da viewport em 390px, sem cortar controles nem provocar rolagem horizontal da página, e MUST manter em telas largas a disposição em uma única linha.

#### Scenario: Ações do cabeçalho em tela estreita

- **WHEN** a viewport tem 390px de largura e o cabeçalho contém marca, controle de tema e ações em um grupo que pode quebrar linha
- **THEN** nenhum controle fica cortado, nenhum rótulo é quebrado no meio de uma palavra e a página não rola na horizontal

#### Scenario: Larguras amplas

- **WHEN** a viewport tem 1280px de largura
- **THEN** o cabeçalho mantém a disposição em uma única linha e a mesma altura de antes

### Requirement: Shell desktop mantém header e sidebar fixos com rolagem independente

No layout desktop, `AdsAdminShell` MUST limitar sua altura à viewport, manter header e sidebar em posição ao rolar o conteúdo principal e MUST rolar o conteúdo principal de forma independente da sidebar. A sidebar MUST rolar internamente somente quando seus itens excederem a altura disponível. O shell MUST NOT depender de altura fixa do header e MUST NOT gerar rolagem vertical duplicada nem rolagem horizontal inesperada da página no uso padrão.

#### Scenario: Página longa no desktop

- **WHEN** a viewport tem 1280×800 e o conteúdo principal excede a altura disponível
- **THEN** o conteúdo principal rola, header e sidebar permanecem na mesma posição e a página não rola

#### Scenario: Sidebar com muitos itens

- **WHEN** os itens da sidebar excedem a altura disponível
- **THEN** a sidebar rola internamente sem movimentar o conteúdo principal

#### Scenario: Sidebar com poucos itens

- **WHEN** os itens da sidebar cabem na altura disponível
- **THEN** a sidebar não apresenta barra de rolagem

#### Scenario: Header com múltiplas linhas

- **WHEN** o conteúdo do header quebra em mais de uma linha no desktop
- **THEN** o header cresce e nem a sidebar nem o conteúdo principal ficam sobrepostos ou cortados

#### Scenario: Viewport com altura reduzida

- **WHEN** a viewport desktop tem altura reduzida
- **THEN** header permanece visível e sidebar e conteúdo principal rolam dentro da altura restante, sem rolagem da página

#### Scenario: Sidebar expandida e recolhida

- **WHEN** o usuário recolhe ou expande a sidebar no desktop
- **THEN** a largura correspondente, a navegação por teclado e o comportamento de rolagem independente são preservados

### Requirement: Layout móvel preserva a rolagem e o Drawer

Fora do layout desktop, o shell MUST manter a rolagem da página e a navegação em `AdsDrawer`, com foco, rolagem e fechamento existentes.

#### Scenario: Viewport móvel

- **WHEN** a viewport tem 390×844 e o usuário abre a navegação
- **THEN** o Drawer abre, rola internamente quando necessário, devolve o foco ao fechar e a página mantém a rolagem própria

### Requirement: Topo opcional da sidebar acompanha o cabeçalho

AdsAdminShell MUST oferecer composição opcional com conteúdo no topo da sidebar alinhado à altura natural do header principal, preservando o layout padrão quando não solicitada. O topo MUST permanecer alcançável enquanto a navegação e o main rolam independentemente.

#### Scenario: Header cresce e sidebar recolhe

- **WHEN** a composição é ativada e o header ou branding tem múltiplas linhas, ou a sidebar é recolhida
- **THEN** os topos compartilham a altura necessária sem sobreposição, corte de texto ou rolagem duplicada

#### Scenario: Conteúdo opcional ausente

- **WHEN** não há conteúdo de topo ou organização fornecido
- **THEN** não há bloco vazio, separador ou altura reservada para esse conteúdo

#### Scenario: Consumidor mantém composição anterior

- **WHEN** o consumidor não ativa a nova composição
- **THEN** layout, estados controlados/não controlados, CSS distribuído e renderização no servidor preservam os contratos existentes

#### Scenario: Navegação móvel

- **WHEN** a viewport passa ao mobile e o usuário abre o menu pelo header
- **THEN** o conteúdo de topo aparece em uma única instância no Drawer, com organização opcional, foco, fechamento e isolamento existentes

#### Scenario: Temas e personalização

- **WHEN** o consumidor aplica temas ou sobrescreve tokens públicos
- **THEN** superfícies, texto, foco e bordas da nova composição respondem sem Tailwind no consumidor

### Requirement: Seleção recolhida é proporcional e tem recuo consistente

Na composição sidebar-header, o item ativo recolhido MUST ter destaque de 2,75rem por 2,75rem sem alargar a barra. Expandido e recolhido MUST ter o mesmo recuo lateral do destaque, preservando ícones, texto, hierarquia, foco e aria-current, com ou sem espaço ocupado pela scrollbar.

#### Scenario: Recolhimento com scrollbar

- **WHEN** a navegação precisa de scrollbar e a sidebar alterna seu estado
- **THEN** o destaque mantém o mesmo recuo da borda e fica quadrado no recolhido, sem mudar a largura da barra ou cortar o conteúdo

#### Scenario: Navegação sem scrollbar

- **WHEN** os itens cabem ou o navegador usa scrollbar sobreposta
- **THEN** o destaque recolhido continua quadrado, com recuo coerente no estado expandido

### Requirement: Menu móvel do shell ocupa a viewport

O menu móvel do shell MUST ocupar a largura e altura da viewport sem faixa de backdrop no rodapé. O branding opcional MUST coexistir com o botão de fechar sem sobreposição, mesmo sem mobileTitle.

#### Scenario: Menu sem título adicional

- **WHEN** o consumidor fornece branding e omite mobileTitle
- **THEN** marca, organização e navegação aparecem a partir do topo, sem espaço editorial vazio, mantendo nome acessível, fechamento e foco

### Requirement: Ícones da navegação mantêm posição horizontal no desktop

Na composição sidebar-header, os ícones de links e grupos de navegação MUST manter a mesma coordenada horizontal ao expandir e recolher a sidebar desktop, com ou sem scrollbar física. Os ícones MUST ficar centralizados no destaque azul recolhido, e o avatar da organização MUST compartilhar a mesma coluna nos dois estados. Ícones MUST permanecer visíveis e contidos nos seus alvos, preservando foco, nomes acessíveis, aria-current e a navegação móvel.

#### Scenario: Recolhimento com scrollbar nativa

- **WHEN** o usuário recolhe e expande a sidebar desktop com itens suficientes para rolagem nos temas claro ou escuro
- **THEN** os ícones mantêm sua coordenada horizontal e a centralização no destaque e o alinhamento do avatar da organização sem serem cortados

#### Scenario: Navegação com scrollbar sobreposta

- **WHEN** o navegador não reserva espaço lateral para a scrollbar
- **THEN** a posição dos ícones permanece estável entre os dois estados

#### Scenario: Consumo com tokens e mobile

- **WHEN** uma aplicação Next.js importa o CSS compilado, personaliza a largura compacta e depois abre o menu em viewport móvel
- **THEN** o eixo desktop acompanha a largura configurada e o menu móvel mantém rótulos e composição completa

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

### Requirement: Footer semântico e totalmente opcional no shell

O ADS MUST oferecer um único slot público e opt-in `AdsAdminShell.Footer`, com conteúdo inicial e final independentes, conteúdo livre e atributos nativos de footer, sem impor footer nas aplicações consumidoras. O slot MUST preservar a região principal, sua rolagem e a navegação lateral nos layouts `standard` e `sidebar-header`, sem reservar espaço quando ausente.

#### Scenario: Shell sem footer

- **WHEN** o consumidor monta Header, Body, Sidebar e Main sem o slot Footer
- **THEN** não existe elemento footer nem espaço reservado, e a geometria anterior permanece inalterada

#### Scenario: Footer com conteúdo inicial e final

- **WHEN** o consumidor monta Footer depois de Body com `start`, `end` e conteúdo opcional
- **THEN** o HTML contém footer semântico com conteúdo legível em ordem de DOM e os slots refluem quando a largura é estreita

#### Scenario: Navegação lateral e rolagem

- **WHEN** o layout usa sidebar normal, recolhida, móvel ou `sidebar-header`, com conteúdo curto ou extenso
- **THEN** footer não sobrepõe Main nem Sidebar e permanece alcançável depois da região principal, com rolagem correta e sem overflow horizontal acidental

#### Scenario: Tokens e acessibilidade

- **WHEN** o consumidor muda temas claro/escuro ou customiza os tokens do footer
- **THEN** fundo, texto e borda seguem tokens CSS públicos sem criar novo landmark main nem introduzir controle focável vazio

### Requirement: Faixa opcional de breadcrumb permanece abaixo do header

AdsAdminShell MUST oferecer uma faixa opt-in abaixo do header, alinhada à área principal e persistente durante a rolagem. Sem conteúdo fornecido, MUST preservar o layout, padding e sombra existentes, sem faixa vazia. Com faixa, MUST usar tokens públicos, sem sombra intermediária, com sombra abaixo da faixa e sem sobreposição de conteúdo. A presença ou ausência da faixa MUST NOT remontar os filhos de Main.

#### Scenario: Shell sem breadcrumb

- **WHEN** a prop breadcrumb é omitida, null ou false
- **THEN** não existe faixa nem espaço reservado e o layout e a sombra anteriores permanecem

#### Scenario: Desktop com conteúdo extenso

- **WHEN** o layout standard ou sidebar-header tem breadcrumb e o conteúdo principal rola com sidebar expandida ou recolhida
- **THEN** a faixa permanece abaixo do header e alinhada ao main, sem alterar a rolagem independente da sidebar ou sobrepor conteúdo

#### Scenario: Mobile e drawer

- **WHEN** a página móvel rola com breadcrumb e o usuário abre e fecha o Drawer
- **THEN** a faixa permanece abaixo do header, o Drawer preserva isolamento e foco, e a página não ganha rolagem vertical duplicada

#### Scenario: Header e trilha com altura variável

- **WHEN** header ou breadcrumb cresce por quebra de linha ou largura reduzida
- **THEN** a faixa acompanha a altura real do header, todos os itens permanecem acessíveis e o conteúdo não fica oculto nem causa overflow horizontal da página

#### Scenario: Temas e sombra

- **WHEN** o consumidor alterna claro e escuro ou personaliza os tokens públicos aplicáveis
- **THEN** a faixa permanece legível e integrada ao header, sem sombra entre ambos e com sombra abaixo da faixa

#### Scenario: Presença dinâmica da trilha

- **WHEN** a aplicação adiciona, atualiza ou remove o breadcrumb sem substituir os filhos de Main
- **THEN** os filhos preservam sua identidade, estado local, efeitos de montagem e foco existente; somente a faixa é adicionada, atualizada ou removida, sem espaço reservado quando ausente

#### Scenario: Trilha registrada após a montagem

- **WHEN** uma aplicação Next.js registra a trilha em um efeito de montagem do conteúdo e a remove posteriormente
- **THEN** a atualização não remonta o conteúdo nem dispara novamente seus efeitos de montagem, e Main permanece um único landmark

### Requirement: Breadcrumb preserva semântica e navegação do consumidor

O shell MUST preservar um único landmark main, a semântica de navegação da trilha, links, itens sem link, item atual e foco visível, sem interpretar a rota ou duplicar a navegação.

#### Scenario: Navegação direta e mudança de rota

- **WHEN** uma aplicação Next.js fornece uma trilha inicial ou atualiza seus itens após navegação
- **THEN** a faixa reflete a composição recebida sem estado de rota próprio e preserva links, itens sem link e aria-current

#### Scenario: Navegação por teclado

- **WHEN** o usuário percorre header, breadcrumb e conteúdo por teclado ou usa tecnologia assistiva
- **THEN** todos os links são alcançáveis com foco visível, o foco não fica oculto pela faixa e existe apenas um landmark main

#### Scenario: Consumo externo

- **WHEN** uma aplicação importa os componentes, tipos e CSS compilado pelos entrypoints públicos
- **THEN** a faixa funciona sem imports internos, Tailwind no consumidor ou dependência adicional de roteamento

### Requirement: Superfície da sidebar continua junto ao footer

No desktop com layout `sidebar-header`, a superfície da sidebar MUST permanecer contínua até o limite inferior do shell, inclusive ao lado do footer, com a cor da navegação definida por `--ads-sidebar-background` e seu fallback temático. O footer MUST preservar sua superfície independente. A geometria, as bordas e a rolagem independente MUST permanecer.

#### Scenario: Temas e personalização

- **WHEN** o shell desktop tem footer e sidebar expandida ou recolhida, nos temas claro ou escuro, com ou sem cor personalizada
- **THEN** a região junto ao footer tem a mesma superfície da navegação, sem alterar a cor do footer

#### Scenario: Conteúdo curto ou longo

- **WHEN** o conteúdo principal ou a navegação tem comprimento variável
- **THEN** a superfície permanece contínua sem alterar as áreas roláveis nem sobrepor conteúdo

#### Scenario: Composições alternativas

- **WHEN** o shell não tem footer ou cabeçalho próprio da sidebar, usa layout standard ou é exibido em mobile
- **THEN** superfícies, geometria, navegação acessível e rolagem existentes são preservadas

#### Scenario: Consumo do CSS público

- **WHEN** uma aplicação Next.js importa o CSS compilado pelos entrypoints públicos
- **THEN** a correção funciona sem configuração adicional, novas props ou dependências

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

### Requirement: Header oferece faixa decorativa opcional

O `AdsAdminShell.Header` MUST permitir uma faixa decorativa no topo com cor CSS definida pelo consumidor e altura opcional padrão de 6 px. A faixa MUST permanecer dentro da caixa do header e MUST NOT alterar dimensões, padding, grid, sticky, borda, sombra, semântica, foco ou interação dos filhos. Sem configuração, o comportamento anterior MUST permanecer.

#### Scenario: Header sem configuração

- **WHEN** o consumidor não informa a faixa
- **THEN** o header mantém a aparência, os atributos e a composição anteriores, incluindo personalização via className

#### Scenario: Faixa personalizada em ambos os temas

- **WHEN** o consumidor informa uma cor arbitrária ou um token de tema e uma altura opcional em pixels ou comprimento CSS
- **THEN** a faixa aparece dentro do topo do header nos temas claro e escuro, usando 6 px quando a altura não é informada

#### Scenario: Geometria e interação preservadas

- **WHEN** a faixa é ativada em desktop ou mobile, no layout standard ou sidebar-header, com ou sem breadcrumb
- **THEN** dimensões, posição sticky, alinhamento dos filhos, sombra, borda e áreas de interação permanecem inalterados, sem novo elemento focável

#### Scenario: Consumo e acessibilidade

- **WHEN** uma aplicação Next.js usa os exports e CSS compilado públicos, inclusive com forced-colors
- **THEN** não precisa de configuração Tailwind e a decoração não interfere na leitura assistiva, foco ou acionamento dos controles; em forced-colors a decoração é ocultada
