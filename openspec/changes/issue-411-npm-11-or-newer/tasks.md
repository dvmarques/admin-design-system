## 1. Contrato e implementação

- [ ] 1.1 Revisar o contrato OpenSpec e alinhar o gate local a npm estável >=11.
- [ ] 1.2 Garantir uso da mesma instância do npm e preservar guards, staging, instalação offline e rollback.
- [ ] 1.3 Cobrir npm 10, 11, 12, major futura, versões inválidas e pré-releases com testes.
- [ ] 1.4 Atualizar documentação e preservar a referência automatizada.

## 2. Validação

- [ ] 2.1 Validar preparação e lockfile com npm 11 e 12 e instalação com npm da CI, incluindo Windows/Linux quando viável; verificar churn.
- [ ] 2.2 Executar testes de release, lint, tipos, build, quality, E2E e `npm run validate`; confirmar ausência de regressões (sem mudanças visuais ou snapshots).
- [ ] 2.3 Executar OpenSpec estrito e revisar diff, distribuição e consumo Next.js; registrar evidências reais.
- [ ] 2.4 Formatar arquivos e executar `npm run format`.
