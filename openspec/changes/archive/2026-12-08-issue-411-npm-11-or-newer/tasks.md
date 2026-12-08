## 1. Contrato e implementação

- [x] 1.1 Revisar o contrato OpenSpec e alinhar o gate local a npm estável >=11.
- [x] 1.2 Garantir uso da mesma instância do npm e preservar guards, staging, instalação offline e rollback.
- [x] 1.3 Cobrir npm 10, 11, 12, major futura, versões inválidas e pré-releases com testes.
- [x] 1.4 Atualizar documentação e preservar a referência automatizada.

## 2. Validação

- [x] 2.1 Validar preparação e lockfile com npm 11 e 12 e instalação com npm da CI, incluindo Windows/Linux quando viável; verificar churn.
- [x] 2.2 Executar testes de release, lint, tipos, build, quality, E2E e `npm run validate`; confirmar ausência de regressões (sem mudanças visuais ou snapshots).
- [x] 2.3 Executar OpenSpec estrito e revisar diff, distribuição e consumo Next.js; registrar evidências reais.
- [x] 2.4 Formatar arquivos e executar `npm run format`.

## Evidências de validação (08/12/2026)

- SHA validado: `fd2d3dae27986cad02841e8e019fa1b4784507a3`.
- [CI geral](https://github.com/dvmarques/admin-design-system/actions/runs/48069186181): formato, lint, tipos, builds, testes Node/Vitest/release/CI, OpenSpec estrito, inspeção de pacotes, peer opcional, smoke Next.js externo e E2E nos quatro jobs aprovados.
- [Matriz npm](https://github.com/dvmarques/admin-design-system/actions/runs/48069186252): quatro combinações npm 11.19.1/12.2.3 em Linux/Windows aprovadas, incluindo preparação, validação de versão, comparação de dependências e instalação com npm de referência.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/48069186098) e [build do site](https://github.com/dvmarques/admin-design-system/actions/runs/48069186062) aprovados; publicação do site dispensada em PR.
- `npm run validate` foi coberto pelos jobs equivalentes da CI, não executado como comando monolítico local. Sem alterações visuais. Archive/sync, revisão e autorização para merge permanecem gates externos às tasks.
