## Why

Widgets sem eventos nativos e dados externos podem tornar obsoletas as validações de `AdsStepForm`, inclusive na confirmação final (issue #399).

Perfil **Critical**: alteração aditiva de API pública e do contrato de navegação assíncrona.

## What Changes

- Adicionar `validationRevision?: string | number` a `AdsStepDefinition` para sinalizar alterações relevantes por id estável.
- Invalidar a etapa sinalizada e as posteriores; impedir avanço ou confirmação que ignore uma etapa anterior invalidada.
- Descartar resultados pendentes obsoletos sem cancelar requisições do consumidor.
- Preservar os fluxos existentes sem revisão explícita.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `admin-flows`: invalidação explícita por etapa e descarte de resultados.

## Impact

- Biblioteca: `@dvmarques/admin-ds-admin`, `AdsStepDefinition` e `AdsStepForm`.
- Consumidores: exemplo independente no Storybook; demo Next.js existente permanece compatível.
- Testes React 19, SSR, acessibilidade, documentação e changelog.
- Fora do escopo: regras de negócio, roteamento, cancelamento de requisições, React 18, dependências e alterações visuais de CSS.
