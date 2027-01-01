## Why

Perfil **Critical**: licenças e distribuição pública. O ADS precisa inventariar dependências e revisar a conformidade continuamente, sem alterar a licença MIT nem contratos públicos. Issue #480.

## What Changes

- Inventário reproduzível do lockfile e SBOM npm, com política versionada e exceções específicas.
- Relatório independente de vulnerabilidades, inicialmente advisory; gate somente após revisão da política e dos artefatos.
- Revisão dos avisos de terceiros e dos pacotes publicados, sem introduzir dependências de runtime.

## Capabilities

### New Capabilities

- `license-compliance`: inventário, avaliação e evidência de licenças de terceiros.

### Modified Capabilities

Nenhuma.

## Impact

Tooling e CI do monorepo; sem mudança de API, tokens, CSS, bundles ou comportamento das aplicações de demonstração. Fora do escopo: certificação jurídica automática e infraestrutura comercial.
