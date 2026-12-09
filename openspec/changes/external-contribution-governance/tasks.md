## 1. Planejamento e governança

- [ ] Revisar proposal, design e delta de contribution-governance; validar OpenSpec em modo estrito.
- [ ] Adicionar CODEOWNERS e conferir proteção de develop, ausência de aprovação obrigatória e requisitos de revisão.
- [x] Revisar formulários e documentar triagem, alinhamento de escopo e labels de entrada.
- [x] Atualizar template de PR e instruções de fork, upstream, CI, revisão e integração; alinhar referências normativas e preservar releases.

## 2. Segurança

- [x] Criar política SECURITY.md e instruções de reporte privado nos templates e guias.
- [ ] Confirmar habilitação administrativa e disponibilidade real do canal privado nativo do GitHub.
- [x] Revisar workflows acionados por PR e isolamento de privilégios, preservar todos os gates; registrar evidências e corrigir problemas encontrados.
- [ ] Validar execução dos checks em PR de fork quando viável; documentar limitações e validações realizadas sem declarar cobertura não comprovada.

## 3. Validação e evidências

- [ ] Revisar diff, links, consistência de documentação e ausência de alterações públicas; registrar justificativa de changelog.
- [ ] Executar formatação final, npm run format e npm run validate (inclui lint, build, tipos, qualidade e E2E); confirmar nenhum E2E falhou.
- [ ] Executar openspec validate --all --strict na versão 2.2.0 e registrar evidências reais de validação.
- [ ] Conferir execução de CI no SHA atual, distinguindo checks executados e skipped; registrar limitações.
