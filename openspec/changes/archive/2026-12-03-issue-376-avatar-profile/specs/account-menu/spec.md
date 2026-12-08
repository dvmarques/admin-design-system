## ADDED Requirements

### Requirement: Borda da foto configurável no menu de conta

AdsAccountMenu MUST aceitar user.avatarPhotoBorder com as opções públicas de AdsAvatar e aplicá-la ao gatilho e à identidade do painel sem alterar dimensões, iniciais, nome acessível ou comportamento do menu.

#### Scenario: Foto configurada

- **WHEN** o consumidor configura a borda da foto e abre o menu
- **THEN** ambos os avatares exibem a opção escolhida nos temas claro e escuro

#### Scenario: Foto indisponível ou configuração omitida

- **WHEN** a foto falha, está ausente ou a configuração de borda é omitida
- **THEN** o comportamento anterior aplicável é preservado, inclusive o tom primary padrão das iniciais
