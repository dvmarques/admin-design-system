## MODIFIED Requirements

### Requirement: Virtualização opcional de linhas

`AdsSmartTable` MUST aceitar `virtualization` (`rowHeight`, `height`, `overscan` opcional) e, com alturas positivas e finitas, renderizar só as linhas visíveis mais o overscan normalizado em uma região rolável de altura máxima `height`, com cabeçalho fixo e altura total equivalente à de todas as linhas. Sem a prop, ou com alturas inválidas, MUST renderizar todas as linhas como antes. O overscan omitido ou não finito MUST usar 6; valores finitos negativos MUST usar zero; valores fracionários não negativos MUST ser arredondados para baixo; zero e inteiros não negativos MUST ser preservados. O overscan não finito MUST NOT desativar a virtualização. A renderização inicial MUST ser igual no servidor e no cliente.

#### Scenario: Muitas linhas

- **WHEN** a tabela recebe milhares de linhas com `virtualization`
- **THEN** apenas as linhas da janela visível e do overscan existem no DOM, e `aria-rowcount` informa o total real mais o cabeçalho

#### Scenario: Rolagem

- **WHEN** a região rolável é rolada
- **THEN** a janela acompanha a posição, `aria-rowindex` das linhas montadas reflete a posição real e as linhas fora da janela deixam de existir

#### Scenario: Configuração ausente ou inválida

- **WHEN** `virtualization` é omitida, ou `rowHeight` ou `height` não são números positivos e finitos
- **THEN** todas as linhas são renderizadas e `aria-rowcount` não é definido

#### Scenario: Acessibilidade da tabela virtualizada

- **WHEN** a tabela virtualizada é verificada com `axe` nos temas claro e escuro
- **THEN** não há violações

#### Scenario: Overscan não finito

- **WHEN** as alturas são válidas e o overscan é NaN, Infinity ou -Infinity
- **THEN** a janela inicial, intermediária e final equivale ao overscan padrão 6, preservando a virtualização, os espaçadores, a semântica ARIA e a linha focada

#### Scenario: Overscan finito

- **WHEN** o overscan é negativo, fracionário, zero ou inteiro positivo
- **THEN** a janela usa o inteiro não negativo resultante da normalização, mantendo seleção e foco e sem alterar os estados de carregamento, vazio e erro
