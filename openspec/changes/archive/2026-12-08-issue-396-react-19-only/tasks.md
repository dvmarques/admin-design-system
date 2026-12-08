## 1. Contrato e distribuição

- [x] 1.1 Atualizar os três manifests e entradas correspondentes do lockfile; manter tokens sem React.
- [x] 1.2 Reforçar inspeção de peers e verificar os manifests instalados a partir de tarballs.

## 2. Documentação e consumidores

- [x] 2.1 Atualizar README, integração, limitações, README dos pacotes e deltas de specs.
- [x] 2.2 Registrar breaking change e impacto de release/migração no changelog e design; preservar histórico.

## 3. Verificação

- [x] 3.1 Validar instalação limpa (`npm ci`), formatação (`npm run format`), lint, build, tipos e `npm run test:quality`. Evidência: CI — https://github.com/dvmarques/admin-design-system/actions/runs/47971005027 (SHA `8c9a8ea`; jobs Política de develop, Qualidade rápida, Artefatos de distribuição: success).
- [x] 3.2 Executar `npm run inspect:packages`, `npm run verify:distribution` e `npm run verify:optional-peer`; confirmar React 19, tipos, CSS, SSR e hidratação externa. Evidência: mesmo run CI (Artefatos de distribuição: success); local `npm run test:quality` — 162 pass, 0 fail, 2 skipped (duração 3028 ms).
- [x] 3.3 Executar `npm run test:e2e` sem falhas; conferir temas, acessibilidade e responsividade nos cenários existentes. Não alterar snapshots sem mudança intencional. Evidência: mesmo run CI — Fluxos no navegador (Chromium 1/2, Chromium 2/2, Firefox, WebKit) e agregado Fluxos no navegador: success. Ressalva local (agente, `npm run validate`): 2 falhas só no Chromium — logo da sidebar recolhida (`e2e/admin-demo.spec.ts`) e foco do `AdsAlert` ao fechar (`e2e/alert.spec.ts`); não reproduzidas na CI.
- [x] 3.4 Executar `npm run validate` e `openspec validate --all --strict` (CLI 2.2.0); revisar o diff e registrar resultados reais. Diagnóstico: `npm run test:verbose` e `npm run test:e2e:verbose`. Evidência: CI integral success no SHA `8c9a8eaa8561562dc69e882e80ed44109a305a7a` (run 47971005027); local `npx @fission-ai/openspec@2.2.0 validate --all --strict --no-interactive` — 74 passed, 0 failed. Mesma ressalva de 2 falhas E2E Chromium locais sem correspondência na CI.

Evidência de implementação: comparação da branch com `develop` confirma seis alterações de peers no lockfile, três manifests, verificadores e documentação. Tokens sem React e versões coordenadas preservados. Ajuste em `verify-public-tarballs.mjs`: no modo registry (`PUBLIC_REGISTRY_VERSION`), peers `^19.0.0` só a partir da versão `0.1.6` (primeira release com breaking no changelog); releases já publicadas (ex.: `0.1.5`) continuam validadas com `>=18.2.0`. Archive/sync: `npx @fission-ai/openspec@2.2.0 archive issue-396-react-19-only --yes` → `openspec/changes/archive/2026-12-08-issue-396-react-19-only/`; deltas em `library-distribution` e `nextjs-consumption`.
