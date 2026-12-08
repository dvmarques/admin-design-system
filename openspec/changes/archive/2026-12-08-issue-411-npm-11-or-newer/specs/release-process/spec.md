## MODIFIED Requirements

### Requirement: Versionamento coordenado e toolchain reproduzível

Todos os manifests versionados do produto, dependências internas e lockfile MUST representar a mesma versão preparada, e a regeneração/validação do lockfile MUST aceitar npm estável 11 ou superior localmente e usar uma versão exata de referência nos ambientes automatizados.

#### Scenario: Release coordenada

- **WHEN** `X.Y.Z` tiver sido preparada
- **THEN** o manifesto raiz MUST declarar `X.Y.Z`
- **AND** todos os manifests em `packages/*` e `apps/*` MUST declarar `X.Y.Z`
- **AND** referências internas versionadas MUST usar a versão coordenada aplicável
- **AND** o lockfile MUST refletir esses manifests

#### Scenario: npm reproduzível

- **WHEN** a preparação ou validação regenerar/verificar o lockfile
- **THEN** o projeto MUST declarar uma versão exata do npm
- **AND** a mesma versão de referência MUST ser usada nos ambientes automatizados do processo
- **AND** a preparação local MUST aceitar versões estáveis do npm a partir de 11.0.0
- **AND** MUST usar a mesma instância do npm para conferir a versão, regenerar o lockfile e executar a instalação offline
- **AND** o lockfile MUST permanecer instalável com a versão de referência da CI antes da integração

#### Scenario: npm local incompatível

- **WHEN** a versão do npm local for inferior a 11.0.0, inválida ou pré-release
- **THEN** a preparação MUST falhar antes de escrever arquivos do projeto
- **AND** MUST indicar o requisito mínimo e a versão encontrada
