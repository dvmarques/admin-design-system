## 1. Planejamento e governança

- [x] Revisar proposal, design e delta de contribution-governance; validar OpenSpec em modo estrito.
- [x] Adicionar CODEOWNERS e conferir proteção de develop, ausência de aprovação obrigatória e requisitos de revisão.
- [x] Revisar formulários e documentar triagem, alinhamento de escopo e labels de entrada.
- [x] Atualizar template de PR e instruções de fork, upstream, CI, revisão e integração; alinhar referências normativas e preservar releases.

## 2. Segurança

- [x] Criar política SECURITY.md e instruções de reporte privado nos templates e guias.
- [x] Confirmar habilitação administrativa e disponibilidade real do canal privado nativo do GitHub.
- [x] Revisar workflows acionados por PR e isolamento de privilégios, preservar todos os gates; registrar evidências e corrigir problemas encontrados.
- [x] Documentar as limitações da CI interna e transferir a validação operacional de fork e CODEOWNERS para a #421, conforme escopo revisado aprovado pelo mantenedor.

## 3. Validação e evidências

- [x] Revisar diff, links, consistência de documentação e ausência de alterações públicas; registrar justificativa de changelog.
- [x] Confirmar formatação final e validações equivalentes a npm run validate (lint, build, tipos, qualidade e E2E) na CI após a correção de formatação.
- [x] Revalidar OpenSpec 2.2.0 em modo estrito após a revisão de escopo e registrar evidências.
- [x] Conferir execução de CI no SHA da revisão de escopo, distinguindo checks executados e skipped; registrar limitações.

## Evidências

- CI do SHA `bbda86b96b0fee02c6ecbf749801e03d82654c49`: [qualidade, OpenSpec e E2E](https://github.com/dvmarques/admin-design-system/actions/runs/48291854424), [segurança](https://github.com/dvmarques/admin-design-system/actions/runs/48291854435) e [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/48291854403). Treze checks aprovados, zero falhas; publicação e validação de release não aplicáveis.
- Formatação, lint, builds, tipos, testes Node e Vitest, E2E nos quatro jobs de navegador e consumo externo comprovados em etapas equivalentes da CI remota; o comando agregado npm run validate não foi executado localmente. OpenSpec 2.2.0 validado em modo estrito na CI.
- CODEOWNERS adicionado e regras de develop conferidas por inspeção; a solicitação automática de revisão permanece por comprovar em PR externa após o arquivo estar presente na branch base.
- Em 09/12/2026, o mantenedor confirmou a habilitação de Private Vulnerability Reporting e apresentou a tela administrativa do GitHub, com limite diário de 10 relatos e CWE obrigatório desativado. A configuração não foi consultada independentemente pela API; nenhum relato de teste foi enviado.
- A execução real de PR de fork e a notificação automática do CODEOWNERS foram transferidas para a #421 por decisão do mantenedor em 09/12/2026. A CI de branch interna não comprova essas condições. A #421 depende da presença do CODEOWNERS em develop.
- A CI do SHA `96d8770ce50e153e9c128db3a4acc686a5a3f7a5` também concluiu com treze checks aprovados, zero falhas e dois checks não aplicáveis.
- No SHA `f7bcbc6b367227a5c784d95816f6364179808cae`, a [Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/48300043444/job/148289588723) falhou apenas na formatação de `docs/contribution-validation.md`; os demais checks aplicáveis passaram. A formatação foi ajustada neste incremento. A CI do novo SHA deve ser confirmada antes de archive ou merge.
- No SHA `edba08c`, Prettier e OpenSpec passaram, mas o teste de reset de AdsMultiSelect apresentou falha intermitente. O commit `dd34da3` sincronizou as três assertions no mesmo waitFor, sem alterar runtime ou reduzir cobertura.
- CI do SHA `dd34da3eb377b5ab99172d49ebad085739f63096`: [qualidade, OpenSpec e E2E](https://github.com/dvmarques/admin-design-system/actions/runs/48317048106), [segurança](https://github.com/dvmarques/admin-design-system/actions/runs/48317048145) e [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/48317048017). Treze checks aprovados, zero falhas; publicação e validação de release não aplicáveis. Formatação, lint, tipos, Vitest, Node, E2E e OpenSpec estrito aprovados. O registro deste checklist gera novo SHA, sujeito a CI antes da integração.
