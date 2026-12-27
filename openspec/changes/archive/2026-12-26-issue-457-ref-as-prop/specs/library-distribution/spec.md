## ADDED Requirements

### Requirement: Ref como prop nos componentes públicos

Os componentes públicos que expõem ref SHALL recebê-lo como prop tipada do React 19, sem wrapper `forwardRef`, apontando ao mesmo elemento nativo documentado e preservando o nome do componente.

#### Scenario: Consumidor React 19 usa ref

- **WHEN** o consumidor passa um objeto ou callback `ref` a `AdsButton`, `AdsInput`, `AdsLink`, `AdsFileUpload`, `AdsOTPInput`, `AdsPasswordInput`, `AdsMaskedInput`, `AdsMultiSelect` ou `AdsCombobox` na apresentação input
- **THEN** o ref recebe o elemento nativo correspondente e é limpo no unmount, como antes da migração

#### Scenario: Apresentação popover sem ref de input

- **WHEN** o consumidor usa `AdsCombobox` com `presentation="popover"`
- **THEN** nenhum ref de input é exigido ou exposto, preservando o contrato anterior
