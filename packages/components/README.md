# @dvmarques/admin-ds-components

Componentes React reutilizáveis do **Admin Design System**: botões, campos e seleção, navegação, tabelas, overlays, feedback, calendário e visualização compacta. Para fluxos e shell administrativos, existe um pacote independente de composições administrativas. A [referência de API no Storybook](https://dvmarques.github.io/admin-design-system/storybook/) descreve os exports disponíveis, variantes e estados.

## Instalar

```bash
npm install @dvmarques/admin-ds-tokens @dvmarques/admin-ds-components
```

Peers obrigatórios: `react ^19.0.0` e `react-dom ^19.0.0` (somente React 19). Instale os pacotes com versões mutuamente compatíveis. O CSS já está compilado, dispensando Tailwind no consumidor.

## Usar em Next.js App Router

Importe globalmente em `app/layout.tsx`, nesta ordem:

```ts
import '@dvmarques/admin-ds-tokens/styles.css';
import '@dvmarques/admin-ds-components/styles.css';
```

Mantenha eventos e estado em uma fronteira Client Component:

```tsx
'use client';

import { useState } from 'react';
import { AdsButton } from '@dvmarques/admin-ds-components';

export function Example() {
	const [count, setCount] = useState(0);
	return <AdsButton onClick={() => setCount((n) => n + 1)}>Total: {count}</AdsButton>;
}
```

Componentes de apresentação sem interatividade podem ser usados em Server Components quando seus contratos permitirem; não transporte callbacks por fronteiras Server/Client.

## Links de texto

`AdsLink` renderiza uma âncora nativa, recebe `href`, atributos HTML de link e
`ref`. Para roteamento, forneça um componente que encaminhe os atributos e
a ref para uma única âncora:

```tsx
import Link from 'next/link';
import { AdsLink } from '@dvmarques/admin-ds-components';

export function Links() {
	return (
		<>
			<AdsLink as={Link} href="/clientes">
				Clientes
			</AdsLink>
			<AdsLink href="https://example.com" target="_blank" rel="noopener noreferrer">
				Documentação (nova aba)
			</AdsLink>
		</>
	);
}
```

O Next.js não é dependência do componente. Para props exclusivas de roteamento,
use um adaptador próprio. Eventos exigem uma fronteira Client Component.
O sublinhado é permanente; `target` e `rel` não são definidos automaticamente.
Personalize `--ads-link-color`, `--ads-link-hover-color`,
`--ads-link-visited-color` e `--ads-link-focus-color` (contorno de foco) no tema
ou em um ancestral. Por padrão, links visitados mantêm a mesma cor.
Verifique o contraste de qualquer override nos fundos em que será usado,
inclusive com maior contraste. Carregue o CSS público após resets genéricos
e evite regras globais de alta especificidade para âncoras.

## Padrões CSS de layout

O pacote distribui as classes opt-in `ads-layout-container`, `ads-layout-stack`, `ads-layout-grid` e `ads-layout-cluster` para compor containers, colunas responsivas, empilhamento e ações com HTML nativo. Não é preciso configurar Tailwind; veja o [guia](../../docs/responsive-layout.md).

## Recursos opcionais

`AdsMaskedInput` **não** pertence ao entrypoint raiz. Apenas se precisar de máscaras:

```bash
npm install react-imask
```

```tsx
'use client';

import { AdsMaskedInput } from '@dvmarques/admin-ds-components/masked-input';
```

O peer opcional `react-imask` usa a faixa `^7.6.1`. Máscara não implica validação de CPF/CNPJ ou de negócio; consulte o guia. Realce de código e Shiki pertencem exclusivamente ao **pacote opcional independente** [pacote opcional de realce de código](https://github.com/dvmarques/admin-design-system/blob/develop/packages/highlighted-code/README.md), não são reexportados aqui.

## Integração e limites

Os tokens e a fonte ficam sob controle da aplicação. `AdsThemeControl` disponibiliza Claro/Escuro/Sistema sem persistir automaticamente; veja [tema e hidratação](https://github.com/dvmarques/admin-design-system/blob/develop/docs/integration.md). Alguns overlays usam portal, foco e `inert`; testes automatizados não substituem testes manuais com leitores de tela/dispositivos reais.

### Apresentação de tabelas

Use `<AdsTable striped wrap>` para habilitar listras alternadas e quebra de texto. Cada opção é independente e desativada por padrão. A cor da listra pode ser personalizada com `--ads-color-table-stripe`; a tabela preserva o hover e a semântica nativa. Sem wrap, a largura mínima intrínseca continua a permitir rolagem horizontal; conteúdo de largura explícita ainda pode exigir rolagem.

**Referências:** [integração](https://github.com/dvmarques/admin-design-system/blob/develop/docs/integration.md) · [API Storybook](https://dvmarques.github.io/admin-design-system/storybook/) · [limitações](https://github.com/dvmarques/admin-design-system/blob/develop/docs/limitations.md) · [histórico](https://github.com/dvmarques/admin-design-system/blob/develop/docs/component-changelog.md) · [release](https://github.com/dvmarques/admin-design-system/blob/develop/docs/release-process.md) · [MIT](https://github.com/dvmarques/admin-design-system/blob/develop/LICENSE.md) e [avisos de terceiros](https://github.com/dvmarques/admin-design-system/blob/develop/docs/licensing.md).

Licença do projeto: MIT, copyright Daniel Marques.
