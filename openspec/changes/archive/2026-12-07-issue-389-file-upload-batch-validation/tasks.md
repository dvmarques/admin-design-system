## 1. Contrato público

- [x] Implementar e exportar o tipo e o callback opcional com veto anterior ao commit.
- [x] Revisar compatibilidade de callbacks, estado controlado/interno, filtros e feedback acessível.

## 2. Testes e exemplos

- [x] Cobrir lotes mistos, limites, rejeição total, veto próprio, MIME vazio, cancelamento e bloqueio em testes unitários.
- [x] Documentar o contrato no Storybook e no changelog, com exemplo de validação integral.
- [x] Demonstrar o consumo do contrato e CSS compilado no Admin Demo e cobrir o fluxo com E2E.

## 3. Verificação

- [x] Formatar arquivos com Prettier e executar `npm run format`.
- [x] Executar `npm run validate`, incluindo lint, build, tipos, quality e E2E; confirmar acessibilidade, temas, responsividade e consumo. Diagnosticar com `npm run test:verbose` ou `npm run test:e2e:verbose` se necessário.
- [x] Executar `openspec validate --all --strict` com o CLI de referência e revisar o diff.

## Evidência de conclusão

- [CI #47947312261](https://github.com/dvmarques/admin-design-system/actions/runs/47947312261), SHA `e514ab0`: todos os jobs obrigatórios concluídos com sucesso, incluindo OpenSpec 2.2.0 em modo strict, Prettier, lint, builds, tipos, testes Node, Vitest (1.652 testes, 15 de AdsFileUpload), cobertura, inspeção de pacotes, verificação de peer opcional e Playwright (602 Chromium, 33 Firefox e 32 WebKit). A suíte de AdsFileUpload, incluindo veto, teclado, axe e viewport de 320px nos temas claro/escuro, integra o projeto Chromium; Firefox/WebKit executam os smokes previstos na configuração. Dois testes Node dependentes do ambiente foram pulados pela suíte; validação de release foi pulada por não se tratar de release.
- A CI executou as etapas equivalentes a `npm run validate` em jobs separados; o comando agregado não foi executado localmente. Revisão do diff da PR #393 e dos cenários da spec concluída.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47947312297) e [build do site](https://github.com/dvmarques/admin-design-system/actions/runs/47947312301) aprovados.
