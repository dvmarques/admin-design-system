## 1. Planejamento

- [x] 1.1 Definir API pública, semântica de revisão, dependências, compatibilidade, riscos e cenários; revisar os artefatos por leitura.
- [x] 1.2 Validar a change com OpenSpec CLI em modo strict.

## 2. Biblioteca

- [x] 2.1 Implementar revisão opcional e invalidação de marcas, navegação e confirmação.
- [x] 2.2 Descartar validações pendentes e silenciosas obsoletas, preservando eventos nativos, foco e controle do consumidor.

## 3. Testes e documentação

- [x] 3.1 Adicionar testes de edição externa, revisão estável, validação final e resultados fora de ordem, SSR e acessibilidade React 19.
- [x] 3.2 Atualizar API, limitações, exemplo Storybook e changelog; revisar diff e consumo público.

## 4. Validação

- [x] 4.1 Formatar arquivos e confirmar `npm run format`, lint, build e typecheck.
- [x] 4.2 Executar `npm run validate` (incluindo quality e E2E), confirmar consumo Next.js e Storybook e ausência de falhas; diagnosticar com `npm run test:verbose` / `npm run test:e2e:verbose` se necessário. Atualizar snapshots somente para mudança visual intencional revisada pelo workflow Linux.
- [x] 4.3 Executar `openspec validate --all --strict` com CLI 2.2.0.

## Evidências de validação

- [CI no commit funcional `1d58e5f`](https://github.com/dvmarques/admin-design-system/actions/runs/47962771514): format, lint, build, typecheck, testes Node/CI e Vitest (91 arquivos, 1657 testes, incluindo os 5 novos testes e SSR) aprovados. Artefatos, Storybook e demo Next.js aprovados.
- OpenSpec 2.2.0 strict: 74 itens aprovados, zero falhas.
- E2E Playwright: Chromium 1/2 (310), Chromium 2/2 (292), Firefox (33), WebKit (32, 1 skipped); nenhum teste falhou. Validação de release não aplicável.
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47962771469) e [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47962771479) aprovados.
- O clone e CLI local foram bloqueados por DNS (EAI_AGAIN). A validação foi realizada pela sequência equivalente oficial da CI, não pela execução local de `npm run validate`. Sem alterações em snapshots. Este commit registra evidências e altera apenas tasks; a CI do novo SHA deve ser conferida antes de integrar.
