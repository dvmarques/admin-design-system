## 1. Tokens e componente

- [ ] 1.1 Confirmar token de borda de controles e adicionar token de tamanho profile na fonte, regenerando artefatos oficiais.
- [x] 1.2 Implementar tamanho e borda de foto, exportar tipos públicos e preservar defaults e cores de fallback.
- [x] 1.3 Garantir nova tentativa após mudança de src, inclusive A → B → A, ausência e falha pré-hidratação.
- [ ] 1.4 Testar tamanhos, opções de borda, precedência de cores, ausência, falha, troca de origem, alt e hidratação.

## 2. Menu de conta

- [x] 2.1 Propagar avatarPhotoBorder ao gatilho e identidade sem alterar tamanhos compactos.
- [ ] 2.2 Testar propagação, fallback, nome acessível, teclado e compatibilidade dos defaults.

## 3. Documentação e consumo

- [x] 3.1 Atualizar stories de avatar e menu com fotos com/sem borda, iniciais e perfil com foto/fallback; documentar API e defaults.
- [ ] 3.2 Atualizar catálogo Demo Next.js usando exports e CSS públicos; testar consumo compilado.
- [ ] 3.3 Validar visualmente temas claro/escuro, contêiner estreito e acessibilidade; atualizar snapshots apenas se intencionais e revisados pelo workflow Linux update-visual-baselines.yml.
- [x] 3.4 Registrar nota pública no changelog em andamento.

## 4. Validação

- [ ] 4.1 Executar Prettier nos arquivos alterados e npm run format.
- [ ] 4.2 Executar npm run lint, npm run build, npm run typecheck e npm run test:quality.
- [ ] 4.3 Executar npm run test:e2e antes do commit e confirmar ausência de falhas; usar npm run test:e2e:verbose ou npm run test:verbose para diagnóstico.
- [ ] 4.4 Executar npm run validate e openspec.cmd validate --all --strict (Linux: npx --yes @fission-ai/openspec@1.15.0 validate --all --strict --no-interactive).
