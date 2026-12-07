## ADDED Requirements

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
