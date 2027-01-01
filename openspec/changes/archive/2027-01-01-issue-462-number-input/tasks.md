## 1. Fundação em components

- [x] 1.1 `AdsNumberInput` com formatos currency/percent/decimal/integer via `Intl.NumberFormat`, locale do `AdsProvider` com override local e export público com tipos
- [x] 1.2 Valor `number | null` controlado/não controlado, `onValueChange`, percentual como fração e vazio como `null`
- [x] 1.3 Edição tolerante (foco sem símbolo/milhar, vírgula/ponto, colagem com símbolo e milhar) e commit no blur/Enter com arredondamento, clamp `min`/`max`/`allowNegative` e restauração em texto inválido
- [x] 1.4 Setas ↑/↓ com `step`, `role="spinbutton"` com valores ARIA, `ref` como prop, `name` oculto com valor bruto e reset nativo
- [x] 1.5 Testes de digitação, colagem, blur, vazio, negativos, limites, formatos, locale/provider, controlado, disabled/readOnly, `AdsField`/aria, ref, reset e axe nos dois temas

## 2. Demonstração, documentação e testes

- [x] 2.1 Story `Forms/Number input` com moeda, percentual, decimal/inteiro e estados
- [x] 2.2 Catálogo do demo em `/catalogo/number-input` com exemplo financeiro e snippets
- [x] 2.3 Docs de integração, inventário visual com inspeção humana pendente e changelog 0.1.8
- [x] 2.4 Snapshot de API atualizado, budgets de bundle recalibrados pela regra e pisos de cobertura pela catraca
- [x] 2.5 E2E do exemplo no catálogo, se o padrão do repo pedir para componente novo

## 3. Validação

- [x] 3.1 `npm run format`
- [x] 3.2 Lint, typecheck, testes, cobertura, build, `verify:types`, `verify:distribution`, `check:api`, `check:deadcode`, `test:ci`
- [x] 3.3 `openspec validate --all --strict` com a CLI 2.2.0 fixada e nenhuma change ativa ao fim
