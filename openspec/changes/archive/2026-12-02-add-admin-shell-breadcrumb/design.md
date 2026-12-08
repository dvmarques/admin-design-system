## Context

O shell expõe Header, Body, Sidebar, Main e Footer. Main é o landmark rolável e focável no desktop; no mobile a página rola e a navegação usa Drawer. O layout sidebar-header alinha o topo da sidebar ao header de altura natural. A spec vigente proíbe contratos de domínio específicos para breadcrumbs; a exceção proposta é apenas um slot de composição, não um modelo de navegação.

## Goals / Non-Goals

**Goals:** faixa alinhada à área principal, persistente, sem sombra intermediária, sem alteração do layout sem breadcrumb, com links acessíveis.
**Non-Goals:** inferir rota, criar itens, alterar AdsBreadcrumb, substituir o Drawer ou introduzir dependências.

## Decisions

1. Usar `breadcrumb?: ReactNode` em Main, em vez de lista de itens no Root ou novo landmark. A aplicação mantém a responsabilidade pelo conteúdo e pela rota. Omitir, null e false não criam faixa; fragmentos/componentes que retornam null internamente são responsabilidade do consumidor (não inspecionar árvores React).
2. Manter Main como único landmark e preservar sua capacidade de rolagem e foco. Separar o padding da faixa do padding do conteúdo apenas na variante opt-in. Preferir posicionamento CSS sticky no scrollport existente e, no mobile, composição com o header persistente de altura natural; se necessário ajustar a estrutura opt-in para manter ambos em fluxo sem offsets fixos. Não introduzir segundo scrollport vertical nem medir alturas com constantes. Validar foco e scrollIntoView abaixo da faixa.
3. Aplicar a sombra somente à borda inferior da faixa quando presente, preservando a sombra anterior sem slot. Usar tokens semânticos e overrides públicos do header onde aplicáveis, respeitando a largura da área principal e a hierarquia de camadas do Drawer/overlays. Evitar seletores globais e estilos Tailwind exigidos do consumidor.
4. Preservar fronteiras Server/Client existentes; a prop aceita composição React, sem hooks de roteamento ou acesso ao DOM durante SSR. Exportar o tipo pelo entrypoint existente. CSS compilado pelo pipeline atual; nenhum peer ou dependência adicional, impacto de bundle limitado à composição e CSS.
5. Usar a semântica de navegação do AdsBreadcrumb, sem nav duplicado; preservar aria-current, foco visível e acesso por teclado. Trilhas longas devem refluir ou permitir acesso integral sem overflow da página; testar altura variável e zoom.

## Risks / Trade-offs

- Sticky em ancestral com overflow pode falhar: testar scrollports reais em ambos os layouts e mobile.
- Header multilinha e faixa longa podem ocultar foco ou conteúdo: testar alturas variáveis e rolagem por teclado.
- Sombra e stacking podem conflitar com sidebar e Drawer: validar visualmente ambos os temas e estados.
- Mudança de DOM pode afetar CSS de consumidores: limitar alterações estruturais à variante opt-in e preservar classes/atributos existentes.
- Rollback: retirar a prop no consumidor restaura o comportamento anterior; eventual reversão de código deve preservar o contrato anterior sem migração de dados.

## Bundle budget

A CI Linux da implementação (`48a41854`, Node 24.22.3) mediu o cenário público admin em 73.625 bytes minificados, acima dos 72.400 anteriores. A faixa exige composição React, medição de altura dinâmica e proteção de foco sob a região sticky. O limite específico de JS minificado passa a 73.700 bytes (+1.300, margem de 75 sobre a medição); sem novas dependências e sem alteração dos demais limites até que haja medição que a justifique. Distribuição e JS/CSS publicados ficaram dentro dos limites existentes. Evidência: [inspeção da CI](https://github.com/dvmarques/admin-design-system/actions/runs/46993523721/job/143866736117).

A CI seguinte (`fb02e764`, Node 24.22.3) confirmou os 73.625 bytes minificados e mediu 24.713 bytes gzip, acima dos 24.350 anteriores. O limite gzip de JS do cenário admin passa a 24.800 bytes (+450, margem de 87). Os testes de orçamento são mantidos sem alterações. Evidência: [inspeção da CI](https://github.com/dvmarques/admin-design-system/actions/runs/46994651174/job/143870631685).

A CI de `bacdaf93` confirmou os dois limites de JS e o CSS minificado (107.001 de 108.100 bytes). O CSS gzip mediu 16.629 bytes ante o limite de 16.400; o novo limite específico é 16.700 bytes (+300, margem de 71), devido aos estilos opt-in de posicionamento, sombra, quebra de linha e foco da faixa. Nenhum outro orçamento ou teste foi alterado. Evidência: [inspeção da CI](https://github.com/dvmarques/admin-design-system/actions/runs/46995362906/job/143873239533).

Após os ajustes de revisão, a CI de `ed97d5d` mediu 73.907 bytes de JS minificado. O orçamento específico passa de 73.700 para 74.000 bytes (+300, margem de 93), devido à reconexão do observador e ao tratamento de foco de descendentes de elementos fixed/sticky. Evidência: [inspeção da CI](https://github.com/dvmarques/admin-design-system/actions/runs/46999948601/job/143889494128). Os demais limites seguem inalterados até nova medição.

A CI de `9a90485` confirmou a medição de JS minificado e registrou 24.824 bytes gzip, 24 acima do limite. O orçamento específico de JS gzip passa de 24.800 para 24.900 bytes (+100, margem de 76), pelo custo dos ajustes de revisão já descritos. Evidência: [inspeção da CI](https://github.com/dvmarques/admin-design-system/actions/runs/47000193743/job/143890461453). Os limites de CSS e os testes permanecem inalterados até nova medição.

## Encerramento

A autorização de archive e squash foi registrada em 02/12/2026. A sincronização incorporou o requisito modificado e os dois requisitos adicionados à spec principal, preservando os demais requisitos. O ambiente de edição remota não disponibilizou a CLI local (tentativa com a versão fixada 1.15.0 não concluiu); o archive foi produzido pela operação equivalente de sincronizar o delta e mover os artefatos para o histórico. A validação strict do SHA arquivado é exigida pela CI antes do squash.
