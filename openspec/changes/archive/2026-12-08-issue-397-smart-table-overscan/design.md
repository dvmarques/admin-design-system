## Context

A validação de alturas já é independente do overscan. O helper aplica Math.floor diretamente, propagando NaN e Infinity para os limites da janela.

## Goals / Non-Goals

**Goals:** garantir janela finita para overscan não finito, preservar os casos válidos e os contratos de foco, índices ARIA, seleção e altura total.

**Non-Goals:** alterar estilos, API, alturas, algoritmos de foco/seleção ou distribuição.

## Decisions

- Centralizar o default 6 no helper: omitido ou não finito usa 6; negativos finitos são limitados a zero; positivos fracionários são arredondados para baixo. Zero e inteiros não negativos são preservados. A alternativa de rejeitar toda a configuração montaria todas as linhas; normalizar somente no componente deixaria o helper vulnerável.
- Manter os requisitos de alturas positivas e finitas; o fallback de alturas inválidas permanece integral. Não limitar inteiros válidos arbitrariamente.
- Testar a janela inicial, intermediária e final, altura dos espaçadores, lista vazia e foco fora da janela; conferir seleção controlada e semântica ARIA no componente e no navegador.
- Manter a fronteira Client Component atual e a renderização inicial determinística no SSR. Nenhuma mudança de tokens, Tailwind, CSS compilado, temas ou classes públicas; sem conflitos CSS adicionais. Sem dependências ou impacto relevante no bundle; a demo e Storybook continuam consumindo os exports públicos.

## Risks / Trade-offs

O fallback 6 mantém a experiência padrão, mas renderiza mais linhas que zero para configurações não finitas. Testar explicitamente ambos e preservar a cobertura dos temas e do consumo Next.js. Reversão localizada no helper, documentação e testes.
