## Why

Consumidores precisam exibir informações complementares da opção confirmada sem duplicar sua descrição em outro componente, inclusive quando os dados são atualizados.

Perfil **Critical**: extensão da API pública com impacto visual e de acessibilidade.

## What Changes

- Adicionar `showSelectedDescription?: boolean` ao AdsCombobox nos modos input e popover, desabilitado por padrão.
- Exibir a descrição da seleção confirmada abaixo do controle, preservando descrições externas e acompanhando atualizações das opções.
- Demonstrar ambos os modos no catálogo e cobrir o contrato com testes.

Fora do escopo: publicação npm, mudanças na seleção e novos tokens.

## Capabilities

### New Capabilities

### Modified Capabilities

- `combobox-autocomplete`: descrição opt-in da seleção confirmada.

## Impact

- `@dvmarques/admin-ds-components`: extensão retrocompatível de AdsCombobox.
- Storybook: exemplos independentes de aplicações consumidoras.
- Sem novas dependências ou mudanças em exports.
