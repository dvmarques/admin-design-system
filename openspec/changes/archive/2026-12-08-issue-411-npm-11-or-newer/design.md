## Context

O script atual bloqueia versões diferentes de 11.19.1 antes de preparar manifests e lockfile. A raiz já declara npm >=11.0.0. O release 0.1.6 aguarda esta correção em develop.

## Goals / Non-Goals

**Goals:** validar versão estável mínima, manter a mesma instância npm em todas as etapas e preservar os gates existentes. **Non-Goals:** alterar CI/publicação OIDC, dependências, APIs, arquitetura React ou CSS.

## Decisions

- Reutilizar a validação SemVer estável existente; rejeitar versões inválidas e pré-releases antes de qualquer escrita. Uma versão local superior não implica garantia antecipada de compatibilidade de futuras majors: a instalação offline e CI continuam obrigatórias.
- Usar o CLI npm que invocou o script, por meio de `npm_execpath` e `process.execPath`, quando disponível, em Windows e Linux; manter fallback para execução direta. Não escolher uma instância diferente na regeneração.
- Manter `packageManager` e workflows fixos em npm 11.19.1 como referência de CI/publicação, sem exigir igualdade local. Alternativa rejeitada: atualizar todas as automações para npm 12 sem necessidade.
- A compatibilidade do lockfile deve ser validada tanto na preparação local quanto na CI de referência; nenhum bypass de peers, scripts ou segurança.

## Risks / Trade-offs

- npm 12 ou versões futuras podem gerar lockfile incompatível: bloquear integração se `npm ci` de referência falhar; investigar churn inesperado.
- Caminhos do CLI variam entre plataformas: cobrir resolução da instância e testar Windows/Linux.
- Rollback: reverter a PR em develop antes de preparar outra release. Não modificar tags ou aprovações existentes.

Não há alteração Server/Client, Tailwind, variáveis CSS, tokens, acessibilidade, composição ou distribuição dos estilos e bundles.
