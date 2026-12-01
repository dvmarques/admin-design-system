## 1. Componente

- [x] 1.1 Adicionar prop opt-in e renderizar descrição nos dois modos, preservando DOM padrão e ancoragem.
- [x] 1.2 Compor aria-describedby com IDs estáveis, incluindo gatilho customizado e AdsField.

## 2. Testes e documentação

- [x] 2.1 Adicionar testes de seleção, atualização, limpeza, ausência, opt-in e acessibilidade nos dois modos.
- [x] 2.2 Demonstrar ambos os modos no Storybook e registrar Added no CHANGELOG.
- [ ] 2.3 Revisar diff, compatibilidade pública, acessibilidade, layout e consumo Next.js.

## 3. Validação

- [ ] 3.1 Formatar arquivos e confirmar npm run format.
- [ ] 3.2 Executar npm run validate (lint, build, typecheck, test:quality e E2E sem falhas).
- [ ] 3.3 Validar OpenSpec com openspec.cmd validate --all --strict ou equivalente Linux fixado.
- [ ] 3.4 Confirmar CI no SHA atual, incluindo build de consumidores e E2E; atualizar snapshots apenas se intencionais, revisados e pelo workflow Linux oficial.
