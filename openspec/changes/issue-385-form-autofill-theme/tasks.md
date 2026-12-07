## 1. Implementação

- [ ] 1.1 Corrigir o autofill no CSS público compartilhado, preservando estados, foco, cores forçadas e API.
- [ ] 1.2 Atualizar documentação dos controles e changelog público.

## 2. Regressão

- [ ] 2.1 Adicionar testes do CSS distribuído e do navegador para temas, personalização, foco e estados.
- [ ] 2.2 Verificar autofill nativo no Chromium, inclusive credenciais; se possível, Firefox e WebKit.
- [ ] 2.3 Verificar acessibilidade, responsividade, Storybook e consumo Next.js; atualizar snapshots somente se intencionais e revisados pelo workflow Linux oficial.

## 3. Validação

- [ ] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E) e confirmar que nenhum E2E falha; usar `npm run test:e2e:verbose` para diagnóstico.
- [ ] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.
