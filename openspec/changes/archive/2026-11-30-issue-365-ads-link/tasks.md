## 1. Biblioteca

- [x] 1.1 Implementar e exportar `AdsLink` e tipos, sem dependência de roteamento.
- [x] 1.2 Implementar CSS distribuído, tokens, estados e preferências de acessibilidade.

## 2. Consumidores

- [x] 2.1 Documentar API, tokens e exemplos Storybook.
- [x] 2.2 Demonstrar âncora e roteamento em texto e tabela no catálogo Next.js, com exemplo SSR.
- [x] 2.3 Atualizar changelog público.

## 3. Verificação

- [x] 3.1 Adicionar testes de semântica, ref, composição, CSS, contraste e teclado, com E2E para temas e Next.js.
- [x] 3.2 Executar formatação dos arquivos e `npm run format`, lint, build e typecheck.
- [x] 3.3 Executar `npm run validate`, incluindo `test:quality`, e `npm run test:e2e`; confirmar ausência de falhas. Atualizar snapshots apenas se intencional e revisado, pelo workflow Linux.
- [x] 3.4 Executar `openspec validate --all --strict` e revisar diff final e compatibilidade.

Evidências: [CI do commit `8713282`](https://github.com/dvmarques/admin-design-system/actions/runs/46552951832) aprovada integralmente: format, lint, typecheck, builds e inspeção de pacotes, testes Node e Vitest com cobertura, OpenSpec strict e matriz Playwright Chromium, Firefox e WebKit, incluindo smoke de tarballs Next.js externo. Security Gate e Pages também aprovados. A sequência equivalente de `npm run validate` foi executada na CI, não localmente. Não houve atualização de snapshots. O archive e a sincronização da spec são validados novamente no SHA final antes do squash.
