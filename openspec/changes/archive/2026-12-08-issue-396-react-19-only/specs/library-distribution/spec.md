## ADDED Requirements

### Requirement: Contrato exclusivo de React 19

Os pacotes `components`, `admin` e `highlighted-code` MUST declarar React e React DOM como peers `^19.0.0`, com metadados coerentes no lockfile e na distribuição publicada. O pacote `tokens` MUST permanecer independente de React.

#### Scenario: Consumidor com React 19

- **WHEN** uma aplicação instala os pacotes React com React e React DOM 19.x mutuamente compatíveis
- **THEN** os peers de React são satisfeitos, sem exigir outra major de React

#### Scenario: Consumidor com major fora do contrato

- **WHEN** o gerenciador resolve React ou React DOM fora da major 19
- **THEN** os peers dos pacotes ADS identificam a incompatibilidade, sem prometer suporte a React 18 ou majors futuras
