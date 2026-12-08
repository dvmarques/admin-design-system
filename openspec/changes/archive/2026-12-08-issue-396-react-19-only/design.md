## Context

O workspace já usa React 19; os peers dos três pacotes React não limitam a major. A distribuição externa já tem prova de tipos, build, CSS, SSR e hidratação. A issue #396 restringe o contrato sem alterar componentes.

## Goals / Non-Goals

- Restringir os peers e impedir regressões no contrato publicado.
- Preservar a configuração de Next.js, limites Server/Client, APIs públicas e CSS compilado.
- Não mudar tokens, temas, Tailwind, acessibilidade, responsividade, stories, dependências de runtime ou orçamentos de bundle.

## Decisions

- Usar `^19.0.0`, que admite versões estáveis 19.x e exclui 18 e 20. Manter a versão React 19 já usada na fixture externa, sem mudar dependências de terceiros. Uma única versão exercitada não certifica cada minor.
- Verificar peers exatos e alinhamento do lockfile no inspetor de pacotes; verificar também metadados do pacote instalado no consumidor de tarballs/registry. Não restringir peers transitivos de terceiros.
- Documentar migração conjunta de React/React DOM. A redução de compatibilidade é breaking; em 0.x, recomendar avaliar incremento minor (0.2.0) em release separada, sem alterar a versão em andamento nem publicar nesta PR.

## Risks / Trade-offs

- Instalações com React 18 ou major futura deixam de satisfazer os peers; evitar `--force`/`--legacy-peer-deps`. A reversão do commit antes da publicação restaura a faixa anterior.
- O smoke externo e o E2E existentes verificam comportamento com React 19, não substituem a cobertura de todas as minors. Não alterar snapshots sem mudança visual intencional.
