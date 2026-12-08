## 1. Planejamento

- [x] 1.1 Revisar issue, contrato atual, opções de normalização, foco e compatibilidade; definir cenários.
- [x] 1.2 Validar a change com OpenSpec em modo strict.

## 2. Biblioteca e regressão

- [x] 2.1 Adicionar regressões no helper e no componente público; confirmar falha do helper anterior à correção.
- [x] 2.1.1 Executar a regressão do componente público também contra o código anterior à correção.
- [x] 2.2 Centralizar default e normalizar overscan, preservando alturas, foco, seleção, índices ARIA e espaçadores.
- [x] 2.3 Cobrir listas vazias, rolagem inicial/intermediária/final e parâmetros inválidos; verificar testes unitários React 19.

## 3. Consumidores e documentação

- [x] 3.1 Documentar o contrato público, Storybook e changelog; manter estilos e API.
- [x] 3.2 Demo no padrão; NaN coberto em unitário, componente e SSR; regressão E2E, incluindo foco e seleção.

## 4. Validação

- [x] 4.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [x] 4.2 Validar por meio dos jobs equivalentes de CI a `npm run validate` (lint, build, tipos, quality e E2E); confirmar consumo do CSS compilado, Storybook e acessibilidade. Diagnóstico: `npm run test:verbose` e `npm run test:e2e:verbose`. Não atualizar snapshots sem alteração visual intencional revisada.
- [x] 4.3 Executar `openspec.cmd validate --all --strict` (Linux: `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive`) e revisar o diff e os checks no SHA de implementação.

## Evidências

- SHA de implementação `c9dee6f`: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47962062462) verde (format, lint, build, tipos, quality, distribuição, OpenSpec strict e matriz E2E completa), [segurança](https://github.com/dvmarques/admin-design-system/actions/runs/47962062305) e [build do site](https://github.com/dvmarques/admin-design-system/actions/runs/47962062247) aprovados. Nenhum snapshot alterado.
- Helper original: NaN monta 0 linhas, Infinity monta 100; corrigido: ambos montam 11. Verificação isolada de 27 combinações aprovada. Vitest: 90 arquivos, incluindo 53 testes avançados e 5 de SSR.
- CI do SHA `eaedcad`: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47962778188), [segurança](https://github.com/dvmarques/admin-design-system/actions/runs/47962778210) e [build do site](https://github.com/dvmarques/admin-design-system/actions/runs/47962778021) aprovados.
- Evidência RED: [PR temporária #406](https://github.com/dvmarques/admin-design-system/pull/406), [job Vitest](https://github.com/dvmarques/admin-design-system/actions/runs/47963733011/job/147132326641), SHA `e548ca2`: restaurados somente os dois arquivos de runtime ao código anterior; 12 testes falharam conforme esperado, incluindo helper, componente público (NaN: zero linhas; Infinity: 100; -Infinity: cinco em vez de 11), foco, seleção e SSR. Os mesmos testes passaram na PR #402.
- Limitação: sem checkout local por falha de rede nas primeiras rodadas; o comando agregado `npm run validate` foi substituído pelos jobs equivalentes de CI, aprovados.
- SHA pré-archive `fee19b553a1c93f45de69b9acaa71e0431ace3b2` (commits após `6d36ff3` só em `tasks.md`/PR; código equivalente a `786aba7`): [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47974663365), [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47974663334), [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47974663321).
- Ajustes de revisão (I1–I4, S1–S4): `.openspec.yaml`, changelog, demo sem `overscan: NaN`, `integration.md`, literais nos testes, título E2E e README. Validação local no HEAD `cf2c223`: `npm run format`, `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality` (90 arquivos, 1682 testes), `npm run test:e2e -- e2e/smart-table-advanced.spec.ts` (9/9), `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` (74/74).
- CI no SHA `cf2c223`: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47966406311), [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47966406324), [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47966406262).
- Rodada 2 (`6d36ff3`): changelog sem linha entre #390 e #397 (simulação de merge com `cursor/review-followups-pr-b-0504` confirma colagem), demo/docs alinhadas. Validação local: `npm run format`, `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality` (90 arquivos, 1682 testes), `npm run test:e2e -- e2e/smart-table-advanced.spec.ts` (9/9), OpenSpec strict (74/74). CI do código: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47969351238), [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47969351394), [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47969351189).
- HEAD final `786aba7`: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47974663365), [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47974663334), [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47974663321).

## Archive

- Change movida para `openspec/changes/archive/2026-12-08-issue-397-smart-table-overscan`; spec principal `openspec/specs/smart-table/spec.md` sincronizada (virtualização e normalização de overscan). Commit do archive: `2960a94bd14c4e1323cd7224d8b39fc1b6c9ed6c`. `npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive`: 73/73 após o sync.
- HEAD final `cdc0cd9d4c48fcf7a9101d9cfcc5d2a4a6accbe9` (merge com `develop`, baseline de distribuição do `@dvmarques/admin-ds-admin`; código em `7c535eb`): [CI](https://github.com/dvmarques/admin-design-system/actions/runs/47982716085), [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/47982715978), [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47982716100).
