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
