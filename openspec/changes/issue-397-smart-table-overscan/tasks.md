## 1. Planejamento

- [x] 1.1 Revisar issue, contrato atual, opções de normalização, foco e compatibilidade; definir cenários.
- [x] 1.2 Validar a change com OpenSpec em modo strict.

## 2. Biblioteca e regressão

- [x] 2.1 Adicionar regressões no helper e no componente público; confirmar falha do helper anterior à correção.
- [ ] 2.1.1 Executar a regressão do componente público também contra o código anterior à correção.
- [x] 2.2 Centralizar default e normalizar overscan, preservando alturas, foco, seleção, índices ARIA e espaçadores.
- [x] 2.3 Cobrir listas vazias, rolagem inicial/intermediária/final e parâmetros inválidos; verificar testes unitários React 19.

## 3. Consumidores e documentação

- [x] 3.1 Documentar o contrato público, Storybook e changelog; manter estilos e API.
- [x] 3.2 Exercitar overscan inválido na demo Next.js e adicionar regressão E2E, incluindo foco e seleção.

## 4. Validação

- [x] 4.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [x] 4.2 Validar por meio dos jobs equivalentes de CI a `npm run validate` (lint, build, tipos, quality e E2E); confirmar consumo do CSS compilado, Storybook e acessibilidade. Diagnóstico: `npm run test:verbose` e `npm run test:e2e:verbose`. Não atualizar snapshots sem alteração visual intencional revisada.
- [x] 4.3 Executar `openspec.cmd validate --all --strict` (Linux: `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive`) e revisar o diff e os checks no SHA de implementação.

## Evidências

- SHA de implementação `c9dee6f`: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47962062462) verde (format, lint, build, tipos, quality, distribuição, OpenSpec strict e matriz E2E completa), [segurança](https://github.com/dvmarques/admin-design-system/actions/runs/47962062305) e [build do site](https://github.com/dvmarques/admin-design-system/actions/runs/47962062247) aprovados. Nenhum snapshot alterado.
- Helper original: NaN monta 0 linhas, Infinity monta 100; corrigido: ambos montam 11. Verificação isolada de 27 combinações aprovada. Vitest: 90 arquivos, incluindo 53 testes avançados e 5 de SSR.
- Limitação: sem checkout local por falha de rede; não foi possível executar o comando agregado `npm run validate` nem a regressão do componente contra o código anterior. Os jobs equivalentes passaram no SHA de implementação; a atualização documental exige nova CI no SHA final.
