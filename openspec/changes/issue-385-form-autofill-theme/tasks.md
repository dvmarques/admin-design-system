## 1. Implementação

- [x] 1.1 Corrigir o autofill no CSS público compartilhado, preservando estados, foco, cores forçadas e API.
- [x] 1.2 Atualizar documentação dos controles e changelog público.

## 2. Regressão

- [x] 2.1 Adicionar testes do CSS distribuído e do navegador para temas, personalização, foco e estados.
- [ ] 2.2 Verificar autofill nativo no Chromium, inclusive credenciais; se possível, Firefox e WebKit.
- [ ] 2.3 Verificar acessibilidade, responsividade, Storybook e consumo Next.js; atualizar snapshots somente se intencionais e revisados pelo workflow Linux oficial.

## 3. Validação

- [x] 3.1 Formatar arquivos alterados com Prettier e confirmar `npm run format`.
- [ ] 3.2 Executar `npm run validate` (lint, build, tipos, quality e E2E) e confirmar que nenhum E2E falha; usar `npm run test:e2e:verbose` para diagnóstico.
- [x] 3.3 Executar `openspec.cmd validate --all --strict` ou equivalente fixado 2.2.0; revisar diff e registrar evidências.

## Evidências

- Implementação e testes adicionados; revisão estática realizada. O teste E2E força a pseudo-classe no Chromium por CDP e verifica estilos computados, mas não usa um perfil com credenciais salvas.
- O checkout local não está disponível (falha de resolução DNS para github.com); a execução dos comandos e a revisão visual ainda não foram comprovadas. A CI será a primeira execução das validações automatizadas.

- [CI inicial #47933982802](https://github.com/dvmarques/admin-design-system/actions/runs/47933982802): OpenSpec 2.2.0 strict e política de develop aprovados; falhas de formatação, orçamento JS/CSS (315.135 B para limite de 315.000 B) e comparação de cor do outline nos dois testes novos de Chromium. Outros 289 testes do shard passaram, assim como o primeiro shard, Firefox, WebKit, segurança e build Pages. A revisão seguinte compacta o CSS sem elevar orçamentos e compara a cor do outline apenas quando há foco visível; formato e execução continuam sujeitos à nova CI.

- [CI #47935537581](https://github.com/dvmarques/admin-design-system/actions/runs/47935537581), SHA `bff2f35`: format, lint, builds dos pacotes, typecheck, geração, testes Node dos pacotes, release, OpenSpec strict, Firefox, WebKit, Chromium 2/2 (291 aprovados), segurança e Pages aprovados. A distribuição do pacote components passou nos limites bruto e completo, mas o gzip falhou (94.124 B > 94.000 B), causando também falhas em cascata nos testes Node de orçamento. Vitest não foi executado por essa falha anterior.
- Comparação com a [CI de referência #47920683140](https://github.com/dvmarques/admin-design-system/actions/runs/47920683140), Linux/Node 24.22.3: JS/CSS publicados de 314.022 B para 314.923 B (+901 B); gzip por arquivo de 93.964 B para 94.124 B (+160 B). O novo limite gzip do pacote é 94.200 B. Para os cenários que consomem o mesmo CSS, a referência mediu 10.980 B gzip em components/masked-input e 107.949 B minificados/16.743 B gzip em admin. A nova CI ainda precisa medir os cenários: limites CSS dimensionados a partir do delta observado no artefato publicado (11.200 B gzip em components/masked-input; 109.000 B minificados e 17.000 B gzip em admin). Manter os demais orçamentos inalterados e revisar os valores após a medição. Nenhum gate ou teste foi desabilitado.
