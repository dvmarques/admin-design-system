# Identidade visual

Superfícies, espaçamento e cores de gráfico dos tokens. Tudo vem de
`@dvmarques/admin-ds-tokens/styles.css`; nenhuma configuração de Tailwind é necessária.
Os valores estão em `packages/tokens/source/tokens.mjs` e a story
**Foundation/Visual identity** (`apps/docs`) mostra tudo nos dois temas.

## Escala de marca

`color.reference.brand50` a `brand900` (`#eff6ff` a `#1e3a8a`) formam a escala de
marca. O tema claro usa a família azul do projeto (por exemplo `primary` é
`brand600`). O tema escuro Graphite usa valores próprios de ação, foco e seleção,
com `primary` em `#b5c5ff` e ação primária em `#4b67ce`, sem alterar a escala compartilhada. A escala de
referência é interna; os consumidores personalizam as variáveis semânticas públicas.

Para usar outra cor de marca, troque os valores `brand*` em
`packages/tokens/source/tokens.mjs` para o claro e os valores semânticos escuros
para o Graphite; confirme os pares de contraste
(`npm run test:node --workspace @dvmarques/admin-ds-tokens`), ou sobrescreva as variáveis
semânticas na aplicação. Para personalizar o botão primário, ajuste também `--ads-color-action-primary`, `--ads-color-action-primary-hover` e `--ads-color-on-action-primary`. A escala de referência não é
emitida como variável CSS.

Variáveis CSS com prefixo `--_ads-*` (por exemplo `--_ads-af-bg` no autofill de controles de formulário) são **internas ao pacote de componentes**: aparecem apenas no CSS distribuído para compor estados e não fazem parte do contrato público `--ads-*`. Consumidores não devem depender delas; personalização continua pelos tokens públicos.

## Logotipo

A identidade oficial é o símbolo "A" minimalista, com recorte lilás sobre roxo
profundo. Os SVGs em `assets/brand` são a fonte da marca e não fazem parte dos
tokens nem da API pública dos pacotes. A paleta do logotipo (roxo e lilás) é
independente da escala `brand*` dos tokens.

| Arquivo                           | Uso                                                       |
| --------------------------------- | --------------------------------------------------------- |
| `admin-ds-logo.svg`               | símbolo completo, fonte da marca                          |
| `admin-ds-logo.png`               | 512×512 com fundo transparente, gerado a partir do SVG    |
| `admin-ds-mark.svg`               | só o "A", sem fundo, para superfícies escuras             |
| `admin-ds-favicon.svg`            | variante chapada para tamanhos pequenos; favicon do demo  |
| `admin-ds-logo-lockup(-dark).svg` | símbolo com o nome, para fundos claros e escuros (README) |

Ao alterar o SVG, gere o PNG de novo e mantenha as cópias do Storybook
(`apps/docs/public/admin-ds-favicon.svg`) e do demo (`apps/admin-demo/app/icon.svg`)
iguais ao favicon de `assets/brand`.

## Tipografia

| Token                                  | Uso                                               |
| -------------------------------------- | ------------------------------------------------- |
| `--ads-typography-font-family`         | corpo (compatível com o anterior)                 |
| `--ads-typography-font-family-heading` | títulos (`AdsTypography` `heading1` a `heading4`) |
| `--ads-typography-font-family-mono`    | código e valores técnicos                         |

A pilha do corpo e dos títulos é `Inter, "Segoe UI Variable", "Segoe UI",
system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif`; a
monoespaçada é `ui-monospace, "SF Mono", "Cascadia Code", Consolas,
"Liberation Mono", Menlo, monospace`. Os títulos acompanham o corpo
(`var(--ads-typography-font-family)`), então personalizar só a fonte do corpo
continua valendo para os títulos; mudar `fontFamilyHeading` não exige alterar componentes. Use a
monoespaçada em estilos próprios, por exemplo com `font-family:
var(--ads-typography-font-family-mono)`.

**A biblioteca não distribui arquivos de fonte** (decisão da #343: evita dependência de runtime e mantém a licença da Inter sob responsabilidade da aplicação; para outra fonte, sobrescreva `--ads-typography-font-family`). Para que a Inter renderize igual
em Windows, Mac, Linux e Android, a aplicação deve carregá-la. Sem isso, cai no
primeiro item disponível da pilha (por exemplo Segoe UI no Windows ou a fonte do
sistema no Mac), sem quebrar o layout. Em Next.js, `next/font` baixa e
hospeda a Inter no próprio build, sem requisição a CDN externa em tempo de
execução:

```tsx
// app/layout.tsx
import { Inter } from 'next/font/google';
import '@dvmarques/admin-ds-tokens/styles.css';
import '@dvmarques/admin-ds-components/styles.css';
import './fonts.css'; // depois dos CSS do ADS

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="pt-BR" className={inter.variable}>
			<body>{children}</body>
		</html>
	);
}
```

`next/font` gera uma família com nome próprio (não `Inter`), então aplicar apenas
`inter.className` não alcança os tokens: `AdsTypography` e o corpo leem
`--ads-typography-font-family` (e `--ads-typography-font-family-heading`, que a
acompanha) e continuariam na fonte de fallback. Ligue a variável gerada aos
tokens, nos mesmos seletores em que os tokens a declaram e depois dos CSS do ADS,
para que a sobrescrita prevaleça nos temas claro, escuro e sem `data-theme`:

```css
/* app/fonts.css */
:root,
[data-theme='light'],
[data-theme='dark'],
:root:not([data-theme]) {
	--ads-typography-font-family: var(--font-inter), system-ui, sans-serif;
}
```

Confirme no navegador que a fonte computada do `h1` e do `body` é a Inter.

A demonstração (`apps/admin-demo`) e o Storybook (`apps/docs`) carregam a Inter com `@fontsource/inter` (pesos 400, 500, 600 e 700, subconjunto latino, woff2 hospedado no próprio build); a biblioteca em si não depende dele. Como a pilha começa por `Inter`, `next/font` com `variable` e um
`@font-face` próprio também funcionam: defina uma família chamada `Inter`. A
Inter tem licença SIL Open Font License 1.1; preserve o aviso ao hospedá-la.

## Superfícies do tema escuro

Cada papel tem um valor próprio, do mais escuro ao mais claro:

| Papel                        | Valor     | Uso                                               |
| ---------------------------- | --------- | ------------------------------------------------- |
| `--ads-color-background`     | `#18191c` | fundo da página                                   |
| `--ads-color-surface-muted`  | `#1d1e21` | áreas esmaecidas (badge neutro, progresso)        |
| `--ads-color-surface`        | `#212327` | cards, tabelas, painéis                           |
| `--ads-color-surface-raised` | `#2b2d31` | superfícies elevadas (diálogo, popover)           |
| `--ads-color-surface-hover`  | `#34363b` | item em hover, inclusive sobre superfície elevada |

`text` e `text-muted` têm ao menos 4,5:1 sobre todas elas e `border-control`
ao menos 3:1, com e sem `prefers-contrast: more` (pares em
`packages/tokens/tests/contrast-pairs.mjs`). Os valores de cada tema são definidos em `packages/tokens/source/tokens.mjs`.

O Graphite usa texto principal `#e8e9ec`, texto secundário `#a1a1aa`,
borda decorativa `#34363b` e borda de controle `#858892`. A Demo usa a sidebar
padrão do shell, cujo fundo e o do cabeçalho herdam `surface-raised`. Consumidores
podem personalizar as regiões com `--ads-sidebar-background` e `--ads-header-background`.

## Espaçamento

`--ads-spacing-1`, `2`, `3`, `4`, `5`, `6`, `8`, `10`, `12` e `16`
(`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.25rem`, `1.5rem`, `2rem`,
`2.5rem`, `3rem` e `4rem`).

## Cores de gráfico

`--ads-color-chart1` a `--ads-color-chart8` são cores categóricas, com valores
próprios em cada tema. Use-as na ordem, uma por série. A ordem é só uma
sequência de uso: a mesma posição não tem o mesmo matiz nos dois temas.

```css
.meu-grafico-serie-1 {
	stroke: var(--ads-color-chart1);
}
```

**Gráficos não podem depender só de cor.** Acompanhe cada série com rótulo
direto ou legenda com texto e, quando houver mais de uma série, com padrão,
forma do marcador ou estilo de linha diferente. Isso atende o WCAG 1.4.1 e
vale mesmo com as cores distinguíveis abaixo.

O `AdsSparkline` usa `chart1` por padrão e `success` e `danger` nos tons `positive` e
`negative`; os três têm ao menos 3:1 contra `surface` e `surfaceRaised` (pares em
`contrast-pairs.mjs`) e o gráfico sempre tem texto alternativo.

### Verificação

- **Contraste (WCAG 1.4.11):** cada cor tem ao menos 3:1 contra `surface` e
  `surface-raised` do respectivo tema (hoje, ao menos 4,7:1 no claro e 4,9:1 no
  escuro sobre `surface`). Os pares ficam em `contrast-pairs.mjs`.
- **Daltonismo:** `packages/tokens/tests/chart-colors.test.mjs` simula
  protanopia, deuteranopia e tritanopia com as matrizes de Machado et al. (2009),
  severidade 1,0, em RGB linear, e mede a distância ΔE (CIE76) em CIELAB. O teste
  exige ΔE mínimo de 10 entre quaisquer duas cores, em visão normal e nas três
  simulações. Valores atuais do menor ΔE: claro, 21,2 (normal), 15,1
  (protanopia), 14,2 (deuteranopia) e 12,8 (tritanopia); escuro, 19,2, 18,5, 17,3
  e 16,1. A simulação é uma aproximação, não substitui a regra de não depender
  só de cor.

A biblioteca oferece tokens categóricos de cor e o gráfico compacto `AdsSparkline`.
Não inclui paletas sequencial e divergente nem gráficos completos com eixos,
legendas, tooltips ou interatividade.

## Personalização

Sobrescreva os tokens depois de importar `@dvmarques/admin-ds-tokens/styles.css`, com
`[data-theme='light']` e `[data-theme='dark']`, como descrito em
`packages/tokens/README.md`. Se trocar as cores de gráfico, valide o contraste e
a distinção sob simulação com os mesmos testes.
