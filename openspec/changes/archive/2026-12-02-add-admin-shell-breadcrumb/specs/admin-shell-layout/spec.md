## MODIFIED Requirements

### Requirement: Shell permanece extensível sem impor conteúdo de domínio

Header, sidebar e conteúdo MUST aceitar composição arbitrária e o shell MUST NOT criar contratos específicos para usuário, avatar, produto, permissões, notificações ou rotas. Conceitos desse tipo MAY ser compostos pelo consumidor usando componentes públicos. O shell MUST permitir composição opcional de breadcrumb como conteúdo React, sem definir itens ou interpretar rotas.

#### Scenario: Header recebe ações customizadas

- **WHEN** uma aplicação inclui controle de tema, menu de usuário e uma ação própria no header
- **THEN** o shell apresenta o conteúdo recebido sem exigir props específicas para esses conceitos

#### Scenario: Consumidor fornece trilha própria

- **WHEN** a aplicação fornece AdsBreadcrumb pela API pública de Main
- **THEN** o shell apresenta a trilha sem exigir roteador ou modelo de itens e mantém a aplicação responsável pela navegação

## ADDED Requirements

### Requirement: Faixa opcional de breadcrumb permanece abaixo do header

AdsAdminShell MUST oferecer uma faixa opt-in abaixo do header, alinhada à área principal e persistente durante a rolagem. Sem conteúdo fornecido, MUST preservar estrutura, padding e sombra existentes, sem faixa vazia. Com faixa, MUST usar tokens públicos, sem sombra intermediária, com sombra abaixo da faixa e sem sobreposição de conteúdo.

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
