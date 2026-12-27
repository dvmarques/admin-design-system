## Why

A issue #457 pede migrar os componentes que ainda usam `forwardRef` para ref como prop, padrão do React 19 (peer único desde a 0.1.6), simplificando tipos e removendo o wrapper sem mudar a API observável.

## What Changes

- `AdsButton`, `AdsInput`, `AdsLink`, `AdsFileUpload`, `AdsOTPInput`, `AdsPasswordInput`, `AdsMaskedInput`, `AdsMultiSelect` e `AdsCombobox` (apresentação input) passam a ser funções que recebem `ref` nas props tipadas (`ref?: Ref<...>`), apontando ao mesmo elemento nativo de antes.
- Internos `ComboboxInput` e `TriggerButton` (organization-switcher) seguem o mesmo padrão; nenhum `forwardRef` resta nos pacotes.
- `displayName` explícito removido onde o nome da função já o preserva (`AdsCombobox`, `AdsMaskedInput`).
- Snapshot da API pública atualizado: assinaturas `ForwardRefExoticComponent<... & RefAttributes<...>>` viram funções com `ref` nas props.
- Regressões de ref adicionadas onde faltava cobertura (`AdsButton`, `AdsInput`, `AdsMultiSelect`); o dublê de roteador do teste de `AdsLink` passa a usar ref como prop.

Fora do escopo: adicionar ref a componentes que não o expunham, mudar elementos alvo ou comportamento.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `library-distribution`: componentes públicos expõem ref como prop do React 19, sem wrapper `forwardRef`.

## Impact

Pacotes `components` e `admin` (interno), tipos públicos e snapshot de API. Sem efeito observável para consumidores React 19: `ref` continua funcionando nos mesmos elementos; por ser refatoração interna sem efeito para consumidores, não gera nota de changelog. Sem novas dependências.
