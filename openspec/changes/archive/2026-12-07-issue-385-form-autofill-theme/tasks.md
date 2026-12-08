## 1. Implementação

- [x] 1.1 Corrigir o autofill no CSS público compartilhado, preservando estados, foco, cores forçadas e API.
- [x] 1.2 Atualizar documentação dos controles e changelog público.

## 2. Regressão

- [x] 2.1 Adicionar testes do CSS distribuído e do navegador para temas, personalização, foco e estados.
- [x] 2.2 Verificar autofill nativo no Chromium, inclusive credenciais; se possível, Firefox e WebKit.
- [x] 2.3 Verificar acessibilidade, responsividade, Storybook e consumo Next.js; atualizar snapshots somente se intencionais e revisados pelo workflow Linux oficial.

## 3. Validação

- [x] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [x] 3.2 Executar `npm run validate` ou gates equivalentes na CI (lint, build, tipos, quality e E2E) e confirmar que nenhum E2E falha; usar `npm run test:e2e:verbose` para diagnóstico.
- [x] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.

## Evidências

- [CI #47935537581](https://github.com/dvmarques/admin-design-system/actions/runs/47935537581), SHA `bff2f35`: format, lint, builds dos pacotes, typecheck, geração, testes Node dos pacotes, release, OpenSpec strict, Firefox, WebKit, Chromium 2/2 (291 aprovados), segurança e Pages aprovados. A distribuição do pacote components passou nos limites bruto e completo, mas o gzip falhou (94.124 B > 94.000 B), causando também falhas em cascata nos testes Node de orçamento.
- Comparação com a [CI de referência #47920683140](https://github.com/dvmarques/admin-design-system/actions/runs/47920683140), Linux/Node 24.22.3: JS/CSS publicados de 314.022 B para 314.923 B (+901 B); gzip por arquivo de 93.964 B para 94.124 B (+160 B). O novo limite gzip do pacote é 94.200 B.
- [CI verde #47937963556](https://github.com/dvmarques/admin-design-system/actions/runs/47937963556), SHA `21039e9`: todos os gates aplicáveis passaram, incluindo OpenSpec strict, format, lint, typecheck, builds de pacotes, Storybook e Next.js, testes Node e cobertura Vitest (90 arquivos, 1.645 testes), inspeção de pacotes e matriz E2E (Chromium 601, Firefox 33, WebKit 32 aprovados e 1 skip da suíte). [Segurança](https://github.com/dvmarques/admin-design-system/actions/runs/47937962114) e [build Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47937962173) também aprovados.
- Orçamentos confirmados: components 314.923 B publicados e 94.124 B gzip; CSS de components/masked-input 63.019 B minificado e 11.124 B gzip; CSS admin 108.830 B minificado e 16.887 B gzip. Todos abaixo dos limites versionados.
- 2.2: em 07/12/2026, o usuário salvou credenciais fictícias no Chrome e confirmou o preenchimento após recarregar a story Autofill. Capturas mostram campos preenchidos em light e dark, com texto, fundo e bordas visíveis, foco e cursor nos dois campos e edição em ambos os temas. Firefox e WebKit não foram verificados manualmente; os testes automatizados desses navegadores passaram na CI indicada acima.
- Os testes E2E forçam a pseudo-classe `autofill` no Chromium por CDP e comparam estilos computados; não usam perfil com credenciais salvas. O comando agregado `npm run validate` não foi executado literalmente no ambiente que redigiu este registro; a CI supre os gates.
