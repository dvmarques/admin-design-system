## 1. Contrato e implementação

- [ ] 1.1 Implementar a prop pública e CSS opt-in sem alterar geometria, sombra ou interação.
- [ ] 1.2 Documentar tipos, exemplo, compatibilidade, migração e changelog.

## 2. Demonstração e testes

- [ ] 2.1 Adicionar stories de comparação em claro e escuro.
- [ ] 2.2 Adicionar teste de consumo Next.js com CSS compilado, geometria, sticky, borda, sombra, interação e forced-colors.

## 3. Validação

- [ ] 3.1 Revisar diff, acessibilidade, responsividade e consumidores; executar formatação dos arquivos e `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E); confirmar nenhum E2E falhando. Diagnóstico: `npm run test:e2e:verbose` e `npm run test:verbose`. Atualizar snapshots somente se intencionais e revisados pelo workflow Linux.
- [ ] 3.3 Executar `openspec validate --all --strict` com a versão 2.2.0 fixada.
