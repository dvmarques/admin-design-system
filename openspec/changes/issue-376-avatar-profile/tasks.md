## 1. Tokens e componente

- [x] 1.1 Confirmar token de borda de controles e adicionar token de tamanho profile na fonte, regenerando artefatos oficiais.
- [x] 1.2 Implementar tamanho e borda de foto, exportar tipos públicos e preservar defaults e cores de fallback.
- [x] 1.3 Garantir nova tentativa após mudança de src, inclusive A → B → A, ausência e falha pré-hidratação.
- [x] 1.4 Testar tamanhos, opções de borda, precedência de cores, ausência, falha, troca de origem, alt e hidratação.

## 2. Menu de conta

- [x] 2.1 Propagar avatarPhotoBorder ao gatilho e identidade sem alterar tamanhos compactos.
- [x] 2.2 Testar propagação, fallback, nome acessível, teclado e compatibilidade dos defaults.

## 3. Documentação e consumo

- [x] 3.1 Atualizar stories de avatar e menu com fotos com/sem borda, iniciais e perfil com foto/fallback; documentar API e defaults.
- [x] 3.2 Atualizar catálogo Demo Next.js usando exports e CSS públicos; testar consumo compilado.
- [ ] 3.3 Validar visualmente temas claro/escuro, contêiner estreito e acessibilidade; atualizar snapshots apenas se intencionais e revisados pelo workflow Linux update-visual-baselines.yml.
- [x] 3.4 Registrar nota pública no changelog em andamento.

## 4. Validação

- [x] 4.1 Executar Prettier nos arquivos alterados e npm run format.
- [x] 4.2 Executar npm run lint, npm run build, npm run typecheck e npm run test:quality.
- [ ] 4.3 Executar npm run test:e2e antes do commit e confirmar ausência de falhas; usar npm run test:e2e:verbose ou npm run test:verbose para diagnóstico.
- [ ] 4.4 Executar npm run validate e openspec.cmd validate --all --strict (Linux: npx --yes @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive).

## Evidências de validação

- CI do commit `f407815`: [execução 47011942583](https://github.com/dvmarques/admin-design-system/actions/runs/47011942583) aprovada em qualidade, distribuição, política de develop e matriz E2E; geração e verificação de tokens, lint, formato, tipos, builds, testes Node e Vitest aprovados. A CI executou as etapas equivalentes a `test:quality` separadamente.
- [Workflow 47010433605](https://github.com/dvmarques/admin-design-system/actions/runs/47010433605): regeneração e revalidação Chromium aprovadas; somente os dois PNGs de `/componentes` mudaram. A inspeção humana do diff visual ainda não foi comprovada (3.3).
- E2E aprovado na CI após os commits; a execução local pré-commit não foi realizada (4.3). O comando agregado `npm run validate` não foi executado localmente; as etapas equivalentes e OpenSpec 1.15.0 passaram na CI anterior (4.4).
- Develop sincronizada em `81553ce` (PR de sincronização #384), incluindo OpenSpec 2.2.0 e Playwright 1.65.2. Revalidar no novo SHA antes da integração final.
