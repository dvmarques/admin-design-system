## MODIFIED Requirements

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
