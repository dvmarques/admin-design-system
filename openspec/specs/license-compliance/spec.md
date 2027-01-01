# license-compliance Specification

## Purpose

Inventariar dependências do monorepo e revisar continuamente a conformidade de licenças de terceiros, com política versionada, exceções específicas e evidência reproduzível, sem alterar a licença MIT nem os contratos públicos do ADS.

## Requirements

### Requirement: Inventário rastreável de licenças

O projeto SHALL gerar inventário de dependências do monorepo, registrando versões, escopos, declarações de licença, lacunas e vínculo com o lockfile. A revisão de materiais distribuídos SHALL considerar avisos e atribuições de terceiros.

#### Scenario: Inventário incompleto

- **WHEN** o SBOM ou lockfile estiver ausente, inválido ou incompleto
- **THEN** a execução SHALL sinalizar a falha técnica e não declarar conformidade

### Requirement: Avaliação de política e exceções

A validação SHALL diferenciar licenças permitidas, restritas e pendentes de revisão, considerando expressões compostas e exceções específicas com validade. O resultado SHALL ser independente da auditoria de vulnerabilidades.

#### Scenario: Licença desconhecida

- **WHEN** uma dependência não possuir declaração reconhecida ou possuir licença restrita sem exceção válida
- **THEN** o relatório SHALL registrar o finding; o modo obrigatório SHALL retornar falha

#### Scenario: Modo informativo

- **WHEN** a política ainda estiver em avaliação
- **THEN** os findings SHALL ser relatados sem bloquear por licença, mas falhas técnicas SHALL continuar visíveis

#### Scenario: Exceção expirada

- **WHEN** a exceção ultrapassar sua validade
- **THEN** o finding SHALL retornar à avaliação normal da política
