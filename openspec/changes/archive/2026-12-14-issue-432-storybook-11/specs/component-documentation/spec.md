## ADDED Requirements

### Requirement: Dependências compatíveis do catálogo

O catálogo MUST utilizar versões compatíveis do núcleo, framework e addon de documentação do Storybook e preservar a referência navegável ao atualizar a ferramenta.

#### Scenario: Atualização do Storybook

- **WHEN** uma atualização do Storybook é proposta
- **THEN** as dependências diretas e transitivas são resolvidas de forma compatível sem ignorar conflitos de peer dependency, e o build, a referência publicada e os exemplos continuam verificáveis pelos gates existentes
