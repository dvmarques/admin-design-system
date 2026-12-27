## Context

React e React DOM `^19.0.0` são peers obrigatórios; ref como prop é o padrão e `forwardRef` é legado. Onze componentes (nove públicos, dois internos) ainda usavam o wrapper.

## Goals / Non-Goals

**Goals:** remover todo `forwardRef` dos pacotes, tipar `ref` nas props públicas, preservar elemento alvo, nome do componente e comportamento (inclusive callback refs e limpeza no unmount).

**Non-Goals:** expor ref em componentes que não o tinham; alterar a apresentação popover do `AdsCombobox`, que não tem ref de input.

## Decisions

1. `ref?: Ref<Elemento>` declarado na interface de props pública, como já fazia o interno `native-form-controls`. `AdsPasswordInputProps` herda de `AdsInputProps`; `AdsComboboxProps` declara o ref e a sobrecarga popover continua sem ele.
2. Funções nomeadas preservam `displayName` implícito; as atribuições explícitas de `AdsCombobox`/`AdsMaskedInput` foram removidas. `AdsCombobox` mantém a interface de sobrecargas `AdsComboboxComponent`, agora sem `RefAttributes`.
3. Alternativa rejeitada: manter `ForwardRefExoticComponent` apenas nos tipos — esconderia a migração e manteria o wrapper em runtime.

## Risks / Trade-offs

- Consumidores que inspecionavam `$$typeof`/`ForwardRefExoticComponent` observam a troca; não é contrato suportado.
- O diff é grande por reindentação ao remover o wrapper; a revisão deve focar assinaturas e o snapshot de API.
- Sem dependência nova; bundle tende a encolher levemente.
