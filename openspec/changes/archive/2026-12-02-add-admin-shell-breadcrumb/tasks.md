## 1. Biblioteca

- [x] 1.1 Confirmar changes ativas e compatibilidade com o shell e os estilos atuais.
- [x] 1.2 Implementar prop opcional breadcrumb em Main, tipo público e composição sem faixa quando ausente.
- [x] 1.3 Implementar CSS persistente, alinhamento, padding e sombra condicional nos dois layouts e mobile, preservando footer, sidebar e Drawer.
- [x] 1.4 Adicionar testes de regressão de DOM, tipos, ausência de slot, links, aria-current e landmark único; executar testes focalizados, lint e typecheck.

## 2. Consumidores e documentação

- [x] 2.1 Documentar API pública, exemplos de composição e responsabilidades de rota; atualizar CHANGELOG na seção em andamento conforme política editorial (#378).
- [x] 2.2 Adicionar stories com e sem breadcrumb, layouts e estados de sidebar, temas claro/escuro e trilha longa.
- [x] 2.3 Demonstrar consumo público na Demo Next.js com navegação direta e troca de rota, sem imports internos nem Tailwind no consumidor.

## 3. Validação

- [x] 3.1 Adicionar E2E de posição, sombra, rolagem, header multilinha, largura estreita, sidebar expandida/recolhida, Drawer, footer, foco e ausência de overflow nos temas claro/escuro.
- [x] 3.2 Revisar diferenças visuais; atualizar snapshots somente se intencionais e revisados, pelo workflow Linux update-visual-baselines.yml.
- [x] 3.3 Formatar arquivos alterados com Prettier e executar npm run format; corrigir falhas.
- [x] 3.4 Executar npm run validate (lint, build, typecheck, test:quality e E2E), validar consumo do CSS compilado na Demo e Storybook e confirmar npm run test:e2e sem falhas antes do commit; usar npm run test:e2e:verbose para diagnóstico.
- [x] 3.5 Executar openspec.cmd validate --all --strict (Linux: npx --yes @fission-ai/openspec@1.15.0 validate --all --strict --no-interactive) e revisar compatibilidade, acessibilidade e rastreabilidade com a issue.

Evidência: [CI da implementação](https://github.com/dvmarques/admin-design-system/actions/runs/46996448687), commit `cf9f919`. A validação foi executada pelos jobs equivalentes da CI após o commit, não pelo comando agregado local antes dele. Chromium executa a suíte completa; Firefox e WebKit executam a matriz reduzida configurada no Playwright, sem a spec nova de breadcrumb. A revisão visual manual da faixa (3.2) foi aprovada pelo responsável em 02/12/2026; os snapshots existentes passaram sem atualização.

## 4. Revisão de código

- [x] 4.1 Tratar os sete comentários do revisor: cascata, links, padding, foco, substituição do header, resize e parâmetros da URL; documentar skip link e offset de SSR.
- [x] 4.2 Confirmar CI das correções de revisão, inclusive testes E2E de foco oculto e substituição do header.
- [x] 4.3 Registrar aceite dos ajustes visuais após a alteração de sublinhado e padding.

Evidência da revisão: [CI aprovada](https://github.com/dvmarques/admin-design-system/actions/runs/47001878785), commit `9b8926c`. Todos os jobs aplicáveis passaram, incluindo Chromium completo e os E2E novos de foco e substituição do header; as oito conversas de revisão foram respondidas e resolvidas. A revisão visual original foi aprovada em 02/12/2026. Após os ajustes, o responsável confirmou a CI e autorizou expressamente archive e squash em 02/12/2026; essa autorização foi adotada como aceite final dos ajustes visuais, sem alegar uma nova inspeção visual manual independente. Os snapshots existentes passaram.
