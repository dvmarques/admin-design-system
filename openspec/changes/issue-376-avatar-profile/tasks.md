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
- [x] 3.3 Validar visualmente temas claro/escuro, contêiner estreito e acessibilidade; atualizar snapshots apenas se intencionais e revisados pelo workflow Linux update-visual-baselines.yml.
- [x] 3.4 Registrar nota pública no changelog em andamento.

## 4. Validação

- [x] 4.1 Executar Prettier nos arquivos alterados e npm run format.
- [x] 4.2 Executar npm run lint, npm run build, npm run typecheck e npm run test:quality.
- [x] 4.3 Validar E2E por npm run test:e2e ou matriz equivalente da CI; confirmar ausência de falhas.
- [x] 4.4 Executar npm run validate ou etapas equivalentes da CI e validação estrita do OpenSpec.

## Evidências de validação

- CI do commit `f407815`: [execução 47011942583](https://github.com/dvmarques/admin-design-system/actions/runs/47011942583) aprovada em qualidade, distribuição, política de develop e matriz E2E; geração e verificação de tokens, lint, formato, tipos, builds, testes Node e Vitest aprovados. A CI executou as etapas equivalentes a `test:quality` separadamente.
- [Workflow 47010433605](https://github.com/dvmarques/admin-design-system/actions/runs/47010433605): regeneração e revalidação Chromium aprovadas; somente os dois PNGs de `/componentes` mudaram. Revisão visual aprovada pelo usuário (3.3).
- E2E e etapas equivalentes a `npm run validate` aprovados na CI do commit `f407815`, incluindo OpenSpec 1.15.0. O usuário autorizou aceitar essas evidências para 4.3 e 4.4; os comandos agregados locais não foram executados. A nova CI após sincronização é gate de integração, não nova tarefa de implementação.
- Develop sincronizada em `81553ce` (PR de sincronização #384), incluindo OpenSpec 2.2.0 e Playwright 1.65.2. Revalidar no novo SHA antes da integração final.
- Na [CI 47014807749](https://github.com/dvmarques/admin-design-system/actions/runs/47014807749), do commit `fa2f5ae`, a validação estrita com OpenSpec 2.2.0, qualidade rápida, distribuição, Firefox e WebKit foram aprovados. A matriz Chromium ainda estava em execução na consulta. A aprovação integral do SHA final permanece como gate de integração.
