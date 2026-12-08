## 1. Planejamento

- [x] 1.1 Definir API pública, semântica de revisão, dependências, compatibilidade, riscos e cenários; revisar os artefatos por leitura.
- [ ] 1.2 Validar a change com OpenSpec CLI em modo strict.

## 2. Biblioteca

- [x] 2.1 Implementar revisão opcional e invalidação de marcas, navegação e confirmação.
- [x] 2.2 Descartar validações pendentes e silenciosas obsoletas, preservando eventos nativos, foco e controle do consumidor.

## 3. Testes e documentação

- [x] 3.1 Adicionar testes de edição externa, revisão estável, validação final e resultados fora de ordem, SSR e acessibilidade React 19.
- [x] 3.2 Atualizar API, limitações, exemplo Storybook e changelog; revisar diff e consumo público.

## 4. Validação

- [ ] 4.1 Formatar arquivos e confirmar `npm run format`, lint, build e typecheck.
- [ ] 4.2 Executar `npm run validate` (incluindo quality e E2E), confirmar consumo Next.js e Storybook e ausência de falhas; diagnosticar com `npm run test:verbose` / `npm run test:e2e:verbose` se necessário. Atualizar snapshots somente para mudança visual intencional revisada pelo workflow Linux.
- [ ] 4.3 Executar `openspec validate --all --strict` com CLI 2.2.0.

Validações de execução pendentes: clone e CLI OpenSpec 2.2.0 bloqueados por DNS (EAI_AGAIN). Testes adicionados ainda não executados.
