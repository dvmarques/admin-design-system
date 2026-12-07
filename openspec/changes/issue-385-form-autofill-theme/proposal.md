## Why

O preenchimento automático nativo do navegador pode impor fundo claro e texto escuro a campos do ADS, quebrando a identidade visual e a legibilidade no tema escuro (#385).

Perfil **Critical**: correção de CSS público distribuído com impacto em temas, acessibilidade e consumidores.

## What Changes

- Manter fundo, texto e cursor dos controles textuais preenchidos automaticamente alinhados aos tokens do tema ativo.
- Preservar foco, validação, somente leitura, indisponibilidade e cores forçadas.
- Cobrir o CSS distribuído e a regressão no navegador; documentar o comportamento.

Fora do escopo: novas APIs, tokens públicos, dependências, alteração de autenticação ou do comportamento do gerenciador de senhas. Alterar globalmente `color-scheme` é uma melhoria complementar não necessária para corrigir o autofill.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `form-controls`: aparência tematizada durante o preenchimento automático nativo.

## Impact

- Biblioteca: `@dvmarques/admin-ds-components/styles.css`; `AdsInput`, `AdsPasswordInput` e entradas equivalentes que usam a classe compartilhada.
- Consumidores: aplicações React/Next.js e Storybook, sem configuração adicional de Tailwind nem mudanças de props.
- Demo: reutilizar exemplos de formulários e autenticação; sem alteração do fluxo de login.
