## 1. Planejamento

- [x] 1.1 Revisar issue #409, base develop, changes ativas, contratos e alternativas; classificar Critical.
- [x] 1.2 Validar artefatos OpenSpec da change com CLI strict.

## 2. FileUpload

- [x] 2.1 Adicionar regressão de veto e reset (controlado/não controlado, cancelamento, botão e API, erro externo e callbacks).
- [x] 2.2 Corrigir estado de veto e revisar estaticamente o comportamento.
- [x] 2.3 Executar testes focados e confirmar acessibilidade.

## 3. StepForm

- [x] 3.1 Preservar tipo público anterior e defaults; adicionar teste de tipos e de labels omitidas/personalizadas.
- [x] 3.2 Implementar fixture Next.js de revisão e teste E2E com CSS distribuído, foco, busy/inert, resultado obsoleto e confirmação após revalidação.
- [x] 3.3 Executar testes focados e typecheck; revisar acessibilidade e comportamento.

## 4. Documentação e validação

- [x] 4.1 Atualizar documentação, exemplos Storybook existentes e CHANGELOG conforme impacto público; revisar diff e specs.
- [x] 4.2 Executar formatação, lint, build, tipos, quality, distribuição e consumo externo via npm run validate.
- [x] 4.3 Executar npm run test:e2e e validar os navegadores aplicáveis sem falhas; revisar snapshots somente se mudança visual intencional.
- [x] 4.4 Executar openspec validate --all --strict com versão fixada e confirmar evidências de validação final.

## Evidências e pendências

Implementação e revisão estática registradas no commit `01e8615` e no follow-up de revisão. Validação remota em 08/12/2026 no SHA `f78694d8681d781b7842c67a71e7576a839b8c69`:

- 1.2 e 4.4: OpenSpec 2.2.0 `validate --all --strict --no-interactive` aprovado no job Política de develop.
- 2.3 e 3.3: cobertura Vitest e typecheck aprovados no job Qualidade rápida; regressões de reset, labels e acessibilidade incluídas na suíte.
- 4.3: matriz Playwright aprovada em Chromium (dois shards), Firefox e WebKit, incluindo a fixture de revisão de etapas. Execução por projetos na CI, não pelo comando agregado local.
- 4.2: formatação, lint, builds, tipos, cobertura, inspeção de pacotes, peer opcional e smoke de tarballs em Next.js externo aprovados na CI. Os logs do [job Qualidade rápida](https://github.com/dvmarques/admin-design-system/actions/runs/48040766065/job/147389172825) confirmam também `npm run test:ci` (165 testes), além de 1.720 testes Vitest aprovados. Validação equivalente distribuída pelos jobs da CI; o comando agregado `npm run validate` não foi executado localmente.

Evidências: [CI](https://github.com/dvmarques/admin-design-system/actions/runs/48040766065), [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/48040766066) e [GitHub Pages](https://github.com/dvmarques/admin-design-system/actions/runs/48040766045). Validação de release e publicação ignoradas, não contabilizadas como sucesso. Ambiente local sem checkout/dependências; nova CI necessária após este registro.
