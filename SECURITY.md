# Política de segurança

## Versões suportadas

A prioridade para correções de segurança é a versão estável mais recente publicada dos pacotes ADS. Relatos sobre versões anteriores são avaliados caso a caso, sem promessa de backport. A branch `develop` também pode ser objeto de relatos sobre código ainda não publicado.

## Reportar uma vulnerabilidade

Use exclusivamente o canal privado nativo do GitHub: [Security Advisories do ADS](https://github.com/dvmarques/admin-design-system/security/advisories) → **Report a vulnerability**. É necessário entrar em uma conta do GitHub. O botão depende da habilitação administrativa de Private Vulnerability Reporting; se não estiver disponível, não publique o relato em uma issue, PR ou discussão.

Inclua, na medida do possível:

- Pacote, versão ou commit afetado e ambiente de reprodução.
- Descrição do problema, impacto e pré-condições.
- Passos mínimos de reprodução e eventual correção sugerida.
- Evidências sanitizadas, sem credenciais, dados pessoais ou informações de terceiros.

Não explore sistemas de terceiros nem divulgue detalhes que exponham usuários ou consumidores.

## Tratamento e divulgação

O mantenedor analisa o relato privadamente, confirma o impacto, coordena a correção e a publicação do advisory e solicita CVE quando aplicável. A divulgação deve ser coordenada, após a mitigação adequada. Não há SLA fixo de resposta nem programa de recompensa financeira (bug bounty).

Para bugs que não envolvam segurança, siga [Como contribuir](CONTRIBUTING.md).
