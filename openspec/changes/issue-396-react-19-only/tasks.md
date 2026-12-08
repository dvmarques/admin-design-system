## 1. Contrato e distribuição

- [ ] 1.1 Atualizar os três manifests e entradas correspondentes do lockfile; manter tokens sem React.
- [ ] 1.2 Reforçar inspeção de peers e verificar os manifests instalados a partir de tarballs.

## 2. Documentação e consumidores

- [ ] 2.1 Atualizar README, integração, limitações, README dos pacotes e deltas de specs.
- [ ] 2.2 Registrar breaking change e impacto de release/migração no changelog e design; preservar histórico.

## 3. Verificação

- [ ] 3.1 Validar instalação limpa (`npm ci`), formatação (`npm run format`), lint, build, tipos e `npm run test:quality`.
- [ ] 3.2 Executar `npm run inspect:packages`, `npm run verify:distribution` e `npm run verify:optional-peer`; confirmar React 19, tipos, CSS, SSR e hidratação externa.
- [ ] 3.3 Executar `npm run test:e2e` sem falhas; conferir temas, acessibilidade e responsividade nos cenários existentes. Não alterar snapshots sem mudança intencional.
- [ ] 3.4 Executar `npm run validate` e `openspec validate --all --strict` (CLI 2.2.0); revisar o diff e registrar resultados reais. Diagnóstico: `npm run test:verbose` e `npm run test:e2e:verbose`.
