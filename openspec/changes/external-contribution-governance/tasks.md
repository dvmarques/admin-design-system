## 1. Planejamento e governança

- [x] Revisar proposal, design e delta de contribution-governance; validar OpenSpec em modo estrito.
- [x] Adicionar CODEOWNERS e conferir proteção de develop, ausência de aprovação obrigatória e requisitos de revisão.
- [x] Revisar formulários e documentar triagem, alinhamento de escopo e labels de entrada.
- [x] Atualizar template de PR e instruções de fork, upstream, CI, revisão e integração; alinhar referências normativas e preservar releases.

## 2. Segurança

- [x] Criar política SECURITY.md e instruções de reporte privado nos templates e guias.
- [ ] Confirmar habilitação administrativa e disponibilidade real do canal privado nativo do GitHub.
- [x] Revisar workflows acionados por PR e isolamento de privilégios, preservar todos os gates; registrar evidências e corrigir problemas encontrados.
- [ ] Validar execução dos checks em PR de fork quando viável; documentar limitações e validações realizadas sem declarar cobertura não comprovada.

## 3. Validação e evidências

- [x] Revisar diff, links, consistência de documentação e ausência de alterações públicas; registrar justificativa de changelog.
- [x] Executar formatação final, npm run format e npm run validate (inclui lint, build, tipos, qualidade e E2E); confirmar nenhum E2E falhou.
- [x] Executar openspec validate --all --strict na versão 2.2.0 e registrar evidências reais de validação.
- [x] Conferir execução de CI no SHA atual, distinguindo checks executados e skipped; registrar limitações.

## Evidências

- CI do SHA `bbda86b96b0fee02c6ecbf749801e03d82654c49`: [qualidade, OpenSpec e E2E](https://github.com/dvmarques/admin-design-system/actions/runs/48291854424), [segurança](https://github.com/dvmarques/admin-design-system/actions/runs/48291854435) e [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/48291854403). Treze checks aprovados, zero falhas; publicação e validação de release não aplicáveis.
- Formatação, lint, builds, tipos, testes Node e Vitest, E2E nos quatro jobs de navegador e consumo externo comprovados em etapas equivalentes da CI remota; o comando agregado npm run validate não foi executado localmente. OpenSpec 2.2.0 validado em modo estrito na CI.
- CODEOWNERS adicionado e regras de develop conferidas por inspeção; a solicitação automática de revisão permanece por comprovar em PR externa após o arquivo estar presente na branch base.
- Habilitação administrativa do reporte privado e execução real de PR de fork permanecem pendentes. A CI de branch interna não comprova essas condições.
- O commit de atualização deste checklist dispara nova CI; conferir o SHA final antes de archive ou merge.
