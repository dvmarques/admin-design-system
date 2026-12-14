## Why

A issue #419 amplia a governança existente (#210) para contribuições externas via forks. O mantenedor único precisa preservar a autonomia de integração sem abrir acesso de escrita a terceiros. O reporte privado de vulnerabilidades e a execução segura da CI são partes do mesmo fluxo.

Perfil **Critical**: há decisões de segurança, permissões e validação de código não confiável, ainda que não exista mudança de runtime.

## What Changes

- Definir ownership, triagem de issues e revisão de PRs externas, mantendo zero aprovações obrigatórias para PRs próprias.
- Documentar fork, upstream, branch, OpenSpec, CI, revisão e squash.
- Estabelecer canal privado nativo do GitHub para vulnerabilidades, condicionado à habilitação verificada.
- Verificar por inspeção o isolamento de workflows e validar a CI interna, sem reduzir proteções; registrar a validação operacional externa como acompanhamento na #421.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `contribution-governance`: responsabilidade e fluxo externo, incluindo reporte privado.

## Impact

Somente governança, documentação e configuração de colaboração. Nenhum pacote, API pública, token, CSS, bundle, dependência, Storybook ou aplicação Next.js é alterado. O benefício aos consumidores é um processo previsível para propor melhorias e reportar falhas.

Fora do escopo: conceder acesso a terceiros, transferir o repositório, alterar proteções de branches, releases, publicação ou contratos públicos. A execução de PR de fork real e a comprovação da solicitação automática de revisão pelo CODEOWNERS foram transferidas para a #421 por decisão do mantenedor em 09/12/2026; dependem de uma PR externa elegível e da integração do CODEOWNERS na branch base.
