## Context

O ADS é público, tem `develop` como branch padrão e usa PR obrigatória com checks de qualidade e segurança. A regra atual de develop não exige aprovações nem bypass. A governança existente define templates e ciclo OpenSpec.

## Goals / Non-Goals

**Objetivos:** contribuição sem escrita no upstream, ownership explícito, revisão externa pelo mantenedor, autonomia para PRs próprias e canal privado de segurança.

**Não objetivos:** mudar gates, releases, código distribuído, interface, CSS, acessibilidade ou arquitetura de pacotes. Limites Server/Client, temas, distribuição e tamanho de bundle permanecem inalterados.

## Decisions

1. Usar fork como padrão; `* @dvmarques` em `.github/CODEOWNERS` indica responsável e permite solicitação automática de revisão nas PRs aplicáveis. Não exigir aprovação de CODEOWNERS nem autoaprovação: o autor não aprova a própria PR. A autorização humana de integração continua obrigatória conforme o fluxo existente; para PR própria do mantenedor não há necessidade de outra pessoa.
2. Preservar templates e documentação normativa; acrescentar instruções de triagem e links, sem duplicar regras. Usar labels existentes `good first issue` e `help wanted` seletivamente.
3. Usar Private Vulnerability Reporting do GitHub. O botão de reporte depende de configuração administrativa externa ao Git. Confirmar habilitação antes de declarar o canal operacional. Sem SLA ou recompensa prometidos; priorizar release estável mais recente, avaliar anteriores caso a caso.
4. Manter workflows `pull_request` e permissões mínimas. Não usar `pull_request_target` para código não confiável, secrets de escrita, bypass ou desativação de scanners. Revisar também workflows acionados por PR e a política de branches. Primeiro validar por inspeção; execução de fork externo é evidência distinta da CI de uma branch interna.
5. CODEOWNERS é lido da branch base; a solicitação automática só pode ser comprovada após sua presença nessa base. Em 09/12/2026, o mantenedor aprovou separar a validação operacional real de fork e de notificação na #421. A #419 entrega a configuração, documentação, revisão estática, confirmação administrativa do reporte privado e validações de CI interna. A #421 comprovará o comportamento real após a integração em develop. Esta revisão explícita de escopo não equivale a executar o teste externo nem dispensa gates de segurança. O requisito permanente de validação segura permanece.

## Risks / Trade-offs

- Acesso de escrita direto daria mais autonomia a terceiros, mas também possibilidade de merge; preferir forks.
- Exigir aprovação obrigatória bloquearia PRs próprias; revisão externa é política operacional, não uma regra de aprovação universal.
- CI de fork pode precisar de autorização do mantenedor e ter token restrito. Qualquer falha deve ser investigada sem flexibilizar checks.
- Alterações no CODEOWNERS e na documentação podem ser revertidas por PR comum; desabilitar reporte privado não é rollback de rotina, pois remove um canal de segurança.
- Não há impacto em contratos públicos ou dependências; não há nota pública no changelog por se tratar de processo interno.
