## ADDED Requirements

### Requirement: Densidade opcional da navegação desktop recolhida

AdsAdminShell.Navigation MUST oferecer uma opção pública de densidade compacta que reduz o espaçamento vertical entre controles somente na sidebar desktop recolhida. O padrão MUST preservar o espaçamento existente. A opção MUST preservar dimensões dos alvos, foco visível, ordem de teclado e alinhamento dos ícones.

#### Scenario: Densidade compacta ativada

- **WHEN** o consumidor ativa a densidade compacta e recolhe a sidebar desktop
- **THEN** o espaçamento vertical entre controles diminui em relação ao padrão sem reduzir os alvos nem cortar foco ou ícones

#### Scenario: Expansão e mobile

- **WHEN** a opção compacta está ativa e a sidebar é expandida ou o drawer mobile é aberto
- **THEN** o espaçamento e a apresentação correspondem ao comportamento existente

#### Scenario: Compatibilidade padrão

- **WHEN** a opção é omitida ou configurada como padrão
- **THEN** a geometria e o espaçamento existentes são preservados

### Requirement: Grupo com rota ativa possui destaque no desktop recolhido

AdsAdminShell.NavigationGroup MUST aceitar estado ativo informado pelo consumidor, independente da expansão do grupo. No desktop recolhido, o grupo ativo MUST apresentar o mesmo destaque, dimensões, alinhamento e indicador do link selecionado no mesmo layout, usando os mesmos papéis semânticos de tema e personalização. O grupo MUST NOT receber aria-current por conter um filho ativo, nem inferir rotas ou alterar automaticamente seu estado de expansão.

#### Scenario: Grupo ativo e inativo recolhidos

- **WHEN** a sidebar desktop está recolhida e o consumidor informa um grupo ativo e outro inativo
- **THEN** somente o grupo ativo recebe destaque equivalente ao link selecionado, inclusive em sidebar-header com ou sem scrollbar

#### Scenario: Rota muda

- **WHEN** o consumidor atualiza o estado ativo dos grupos e o aria-current dos links
- **THEN** o destaque acompanha os novos valores sem alterar automaticamente o estado open dos grupos

#### Scenario: Expansão e interação acessível

- **WHEN** o usuário focaliza e aciona um grupo recolhido por teclado ou ponteiro
- **THEN** o grupo possui nome acessível, tooltip disponível e foco visível, solicita expansão da sidebar e mantém o comportamento de abertura existente

#### Scenario: Sidebar expandida ou mobile

- **WHEN** o grupo ativo é exibido na sidebar expandida ou no drawer mobile
- **THEN** o grupo preserva sua apresentação e comportamento de disclosure existentes e o filho atual mantém sua seleção quando visível

#### Scenario: Temas e consumo público

- **WHEN** a aplicação Next.js importa o CSS compilado e usa tema claro, escuro ou overrides públicos de seleção
- **THEN** o destaque recolhido do grupo acompanha os mesmos papéis do link ativo sem exigir Tailwind ou integração com roteador

#### Scenario: Estado ativo omitido

- **WHEN** o consumidor não informa estado ativo
- **THEN** o grupo preserva sua apresentação existente
