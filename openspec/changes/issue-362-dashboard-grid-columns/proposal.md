## Motivação

A issue #362 solicita uma API pública para limitar as colunas de AdsDashboardGrid, evitando overrides de CSS no consumidor com três indicadores.

Perfil **Critical**: nova prop pública e CSS distribuído.

## Mudanças

- Expor `columns` opcional com valores inteiros de 1 a 4, alinhados à escala de spans existente.
- Preservar exatamente o comportamento sem prop (1 → 2 → 4); com 3, atingir três colunas a partir de 48rem do container.
- Limitar spans à quantidade de colunas efetivamente disponível e demonstrar a composição no Storybook e em testes.

## Capabilities

### Modified Capabilities

- `dashboard-panel-grid`: limite responsivo de colunas opt-in.

## Impacto

Pacote admin, CSS distribuído e Storybook. Sem novos tokens, dependências ou alterações de estados dos painéis. O modo automático por quantidade de filhos é opcional na issue e fica fora do escopo, assim como publicação e migração do back-admin (após a release).
