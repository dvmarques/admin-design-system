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
- [x] 4.2 Rodar localmente `npm run format`, `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality` e E2E do fluxo step-form; conferir consumo Next.js/Storybook e ausência de falhas na CI do HEAD. Atualizar snapshots somente para mudança visual intencional revisada pelo workflow Linux.
- [x] 4.3 Executar `openspec validate --all --strict` com CLI 2.2.0.

## Evidências de validação

- Local no SHA `4211e65`: `npm run format`, `npm run lint`, `npm run build`, `npm run typecheck` e `npm run test:quality` (Vitest 91 arquivos, **1661** testes; release 162 pass, 2 skipped) aprovados; `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` (**74/74**); E2E `interações de abas, campos, tabela e etapas` (Chromium, inclui `/catalogo/step-form`) aprovado. O comando agregado `npm run validate` e o E2E multi-navegador completo não foram executados localmente.
- [CI no SHA `4211e65`](https://github.com/dvmarques/admin-design-system/actions/runs/47968555713): Qualidade rápida, Artefatos, Política de develop e Fluxos no navegador (Chromium 1/2, Chromium 2/2, Firefox, WebKit) aprovados; Validação de release ignorada (fora de release).
- [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47968555699) e [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47968555679) aprovados no SHA `4211e65`.
- Sem alterações em snapshots nesta rodada de revisão.
