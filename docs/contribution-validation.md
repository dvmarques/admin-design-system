# Validação de contribuições externas (#419)

## Revisão estática

Base inspecionada: `cd27684dfe4e027bb90641d8b8ad360e048e9bc2`.

- Regras de develop: PR obrigatória, zero aprovações, sem aprovação de CODEOWNERS ou da última alteração, sem bypass e nove checks obrigatórios. Nenhuma regra foi alterada.
- CI, Security e Pages recebem o evento `pull_request`; não dependem de `pull_request_target`. Compatibilidade npm de release também usa pull_request com filtro de caminhos.
- CI e compatibilidade npm usam token de leitura; Security usa leitura de contents, com permissão específica de security-events para CodeQL e leitura de pull-requests para Gitleaks. Não há secrets de escrita fornecidos aos jobs de PR inspecionados. Checkout desabilita persistência de credenciais.
- Pages constrói e valida PRs; publicação com pages: write e id-token: write é restrita a develop fora de pull_request. Workflows de publicação de release e atualização de baselines não são disparados por PR.
- `scripts/develop-policy.mjs` trata PR de fork como PR comum, preservando versão coordenada e changelog fechado. Back-merge de release exige branch do mesmo repositório.
- As verificações existentes em `scripts/ci-workflow.test.mjs` incluem ausência de pull_request_target, isolamento de publicação Pages e política de supply chain. Não foi necessário modificar workflows ou scanners para a implementação documental.

## Reporte privado

Em 09/12/2026, o mantenedor confirmou a habilitação de Private Vulnerability Reporting e apresentou a tela administrativa do GitHub, com limite diário de 10 relatos e CWE obrigatório desativado. A confirmação é do mantenedor; não houve consulta independente pela API nem envio de relato de teste.

## Evidências e acompanhamento

- A validação local por checkout e npm não pôde ser executada: falha de resolução DNS para github.com e registry.npmjs.org, inclusive na tentativa com OpenSpec 2.2.0. CI remota não substitui automaticamente todos os comandos locais.
- A solicitação automática por CODEOWNERS depende do arquivo na branch base e de PR externa elegível. Não confundir revisão do arquivo com comprovação de notificação.
- Uma PR de branch interna não comprova execução a partir de fork. Em 09/12/2026, o mantenedor aprovou transferir a comprovação operacional de fork e CODEOWNERS para a [issue #421](https://github.com/dvmarques/admin-design-system/issues/421), após a integração da #420 em develop. A #421 deverá registrar a execução externa, inclusive autorização de workflows, resultados de CodeQL, npm audit, Gitleaks e demais checks. Se houver falha, corrigir sem relaxar proteções.

Não houve alteração de runtime, APIs, estilos, pacotes ou releases. A ausência de nota pública em CHANGELOG.md é justificada por se tratar de governança e documentação internas, sem impacto de segurança do produto distribuído.
