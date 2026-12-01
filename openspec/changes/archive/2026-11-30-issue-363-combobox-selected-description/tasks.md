## 1. Componente

- [x] 1.1 Adicionar prop opt-in e renderizar descrição nos dois modos, preservando DOM padrão e ancoragem.
- [x] 1.2 Compor aria-describedby com IDs estáveis, incluindo gatilho customizado e AdsField.

## 2. Testes e documentação

- [x] 2.1 Adicionar testes de seleção, atualização, limpeza, ausência, opt-in e acessibilidade nos dois modos.
- [x] 2.2 Demonstrar ambos os modos no Storybook e registrar Added no CHANGELOG.
- [x] 2.3 Revisar diff, compatibilidade pública, acessibilidade, layout e consumo Next.js.

## 3. Validação

- [x] 3.1 Formatar arquivos e confirmar npm run format.
- [x] 3.2 Validar npm run validate ou as etapas equivalentes da CI (lint, build, typecheck, test:quality e E2E sem falhas).
- [x] 3.3 Validar OpenSpec com openspec.cmd validate --all --strict ou equivalente Linux fixado.
- [x] 3.4 Confirmar CI no SHA atual, incluindo build de consumidores e E2E; atualizar snapshots apenas se intencionais, revisados e pelo workflow Linux oficial.

## Evidências

- CI 1875 (SHA `9a347ca`): formato, lint, tipos, testes Node e Vitest (88 arquivos; 35 testes de combobox/autocomplete e 39 de popover), build Storybook e Next.js, inspeção de distribuição, peer opcional, smoke de tarballs e Playwright nos quatro jobs concluídos com sucesso. OpenSpec 1.15.0 validado em modo estrito na política de develop. Security Gate aprovado.
- Revisão estática do diff: prop opt-in, composição dos IDs ARIA, classes semânticas, preservação do DOM padrão e ancoragem no controle. Sem novos snapshots. A suíte local e uma inspeção visual manual não foram executadas; evidência de validação automatizada pelos jobs equivalentes da CI.
- Execução: https://github.com/dvmarques/admin-design-system/actions/runs/46551077916
