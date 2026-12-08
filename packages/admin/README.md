# @dvmarques/admin-ds-admin

Composições administrativas do **Admin Design System**: `AdsAdminShell`, dashboard, filtros, tabela inteligente, ações em lote, formulários em etapas, confirmação e componentes opcionais de conta, notificações e organização. O pacote organiza interface, **não** fornece backend, autenticação, autorização, roteador nem regras de negócio.

## Instalar

```bash
npm install @dvmarques/admin-ds-tokens @dvmarques/admin-ds-components @dvmarques/admin-ds-admin
```

`@dvmarques/admin-ds-components` é peer obrigatório do pacote admin; React e React DOM exigem versões `^19.0.0` (somente React 19). O componente de realce de código **não é obrigatório**.

## Usar no App Router

Carregue o CSS compilado uma vez em `app/layout.tsx`, em ordem:

```ts
import '@dvmarques/admin-ds-tokens/styles.css';
import '@dvmarques/admin-ds-components/styles.css';
import '@dvmarques/admin-ds-admin/styles.css';
```

Composição mínima em `app/admin/page.tsx` (o consumidor controla os links e dados):

```tsx
'use client';

import { AdsAdminShell } from '@dvmarques/admin-ds-admin';

export default function AdminPage() {
	return (
		<AdsAdminShell>
			<AdsAdminShell.Header>
				<AdsAdminShell.SidebarToggle />
				Minha aplicação
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar>
					<a href="/admin">Início</a>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>Conteúdo administrativo</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}
```

O shell usa controles com estado de navegação; mantenha a composição interativa em Client Component. O seletor `AdsOrganizationSwitcher` é opcional na sidebar e não pressupõe organizações. `AdsAccountMenu` e `AdsNotificationCenter` recebem dados e callbacks do consumidor.

## Escopo e responsabilidades

Não executa operações de negócio, não busca nem persiste dados, não faz login, não configura autorização nem integra automaticamente Next Router. `AdsSmartTable` apresenta resultados fornecidos pela aplicação, e `getAdsSmartTableCsv` é auxiliar de exportação, não um componente visual. O CSS não exige Tailwind no consumidor; personalize por tokens semânticos e respeite as limitações de foco, scroll, virtualização e SSR.

### Apresentação de tabelas

`AdsSmartTable` aceita `striped` para alternar o fundo das linhas e `wrap` para permitir quebra de texto, inclusive palavras longas. As opções são independentes e desativadas por padrão. Personalize a listra com `--ads-color-table-stripe`. A seleção e o hover continuam identificáveis. Colunas de largura controlada e linhas virtualizadas mantêm o recorte e a altura fixa; controles e conteúdo de largura explícita ainda podem exigir rolagem.

Na virtualização de `AdsSmartTable`, `rowHeight` e `height` devem ser positivos e finitos. O `overscan` omitido ou não finito (`NaN`, `Infinity`, `-Infinity`) usa 6; valores finitos são arredondados para baixo e limitados ao mínimo de zero. Isso preserva a janela visível, a seleção e o foco sem desabilitar a virtualização.

**Referências:** [integração](https://github.com/dvmarques/admin-design-system/blob/develop/docs/integration.md) · [API Storybook](https://dvmarques.github.io/admin-design-system/storybook/) · [Demo](https://dvmarques.github.io/admin-design-system/) · [limitações](https://github.com/dvmarques/admin-design-system/blob/develop/docs/limitations.md) · [histórico](https://github.com/dvmarques/admin-design-system/blob/develop/docs/component-changelog.md) · [release](https://github.com/dvmarques/admin-design-system/blob/develop/docs/release-process.md) · [licença MIT](https://github.com/dvmarques/admin-design-system/blob/develop/LICENSE.md).

Copyright Daniel Marques. As atribuições de terceiros aplicáveis permanecem preservadas.
