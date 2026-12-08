## 1. Planejamento

- [x] 1.1 Revisar issue, contrato atual, opções de normalização, foco e compatibilidade; definir cenários.
- [ ] 1.2 Validar a change com OpenSpec em modo strict.

## 2. Biblioteca e regressão

- [ ] 2.1 Adicionar regressões no helper e no componente público; confirmar falha anterior à correção.
- [ ] 2.2 Centralizar default e normalizar overscan, preservando alturas, foco, seleção, índices ARIA e espaçadores.
- [ ] 2.3 Cobrir listas vazias, rolagem inicial/intermediária/final e parâmetros inválidos; verificar testes unitários React 19.

## 3. Consumidores e documentação

- [ ] 3.1 Documentar o contrato público, Storybook e changelog; manter estilos e API.
- [ ] 3.2 Demonstrar overscan inválido na demo Next.js e adicionar regressão E2E, incluindo foco e seleção.

## 4. Validação

- [ ] 4.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [ ] 4.2 Executar `npm run validate` (lint, build, tipos, quality e E2E); confirmar consumo do CSS compilado, Storybook e acessibilidade. Diagnóstico: `npm run test:verbose` e `npm run test:e2e:verbose`. Não atualizar snapshots sem alteração visual intencional revisada.
- [ ] 4.3 Executar `openspec.cmd validate --all --strict` (Linux: `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive`) e revisar o diff e os checks no SHA atual.
