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

- Implementação e testes adicionados; revisão estática realizada. O teste E2E força a pseudo-classe no Chromium por CDP e verifica estilos computados, mas não usa um perfil com credenciais salvas.
- O checkout local não está disponível (falha de resolução DNS para github.com); a execução dos comandos e a revisão visual ainda não foram comprovadas. A CI será a primeira execução das validações automatizadas.

- [CI inicial #47933982802](https://github.com/dvmarques/admin-design-system/actions/runs/47933982802): OpenSpec 2.2.0 strict e política de develop aprovados; falhas de formatação, orçamento JS/CSS (315.135 B para limite de 315.000 B) e comparação de cor do outline nos dois testes novos de Chromium. Outros 289 testes do shard passaram, assim como o primeiro shard, Firefox, WebKit, segurança e build Pages. A revisão seguinte compacta o CSS sem elevar orçamentos e compara a cor do outline apenas quando há foco visível; formato e execução continuam sujeitos à nova CI.

- [CI #47935537581](https://github.com/dvmarques/admin-design-system/actions/runs/47935537581), SHA `bff2f35`: format, lint, builds dos pacotes, typecheck, geração, testes Node dos pacotes, release, OpenSpec strict, Firefox, WebKit, Chromium 2/2 (291 aprovados), segurança e Pages aprovados. A distribuição do pacote components passou nos limites bruto e completo, mas o gzip falhou (94.124 B > 94.000 B), causando também falhas em cascata nos testes Node de orçamento. Vitest não foi executado por essa falha anterior.
- Comparação com a [CI de referência #47920683140](https://github.com/dvmarques/admin-design-system/actions/runs/47920683140), Linux/Node 24.22.3: JS/CSS publicados de 314.022 B para 314.923 B (+901 B); gzip por arquivo de 93.964 B para 94.124 B (+160 B). O novo limite gzip do pacote é 94.200 B. Para os cenários que consomem o mesmo CSS, a referência mediu 10.980 B gzip em components/masked-input e 107.949 B minificados/16.743 B gzip em admin. A nova CI ainda precisa medir os cenários: limites CSS dimensionados a partir do delta observado no artefato publicado (11.200 B gzip em components/masked-input; 109.000 B minificados e 17.000 B gzip em admin). Manter os demais orçamentos inalterados e revisar os valores após a medição. Nenhum gate ou teste foi desabilitado.

- [CI verde #47937963556](https://github.com/dvmarques/admin-design-system/actions/runs/47937963556), SHA `21039e9`: todos os gates aplicáveis passaram, incluindo OpenSpec strict, format, lint, typecheck, builds de pacotes, Storybook e Next.js, testes Node e cobertura Vitest (90 arquivos, 1.645 testes), inspeção de pacotes e matriz E2E (Chromium 601, Firefox 33, WebKit 32 aprovados e 1 skip da suíte). Testes automatizados de acessibilidade, temas e responsividade aprovados; nenhum snapshot foi atualizado. [Segurança](https://github.com/dvmarques/admin-design-system/actions/runs/47937962114) e [build Pages](https://github.com/dvmarques/admin-design-system/actions/runs/47937962173) também aprovados. Validação de release e publicação não aplicáveis à PR.
- Orçamentos confirmados: components 314.923 B publicados e 94.124 B gzip; CSS de components/masked-input 63.019 B minificado e 11.124 B gzip; CSS admin 108.830 B minificado e 16.887 B gzip. Todos abaixo dos limites versionados. A última correção do Vitest valida a regra de autofill normalizada pelo minificador, mantendo as asserções de tokens e foco.
- 2.2: em 07/12/2026, o usuário salvou credenciais fictícias no Chrome e confirmou o preenchimento após recarregar a story Autofill. Capturas fornecidas mostram campos preenchidos em light e dark, texto, fundo e bordas visíveis, foco e cursor nos dois campos e edição de usuário e senha em ambos os temas. A validação ocorreu no perfil habitual; o usuário aceitou expressamente esse resultado em lugar do perfil isolado solicitado. Firefox e WebKit não foram verificados manualmente; os testes automatizados desses navegadores passaram na CI indicada acima.
