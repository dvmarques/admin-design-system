# Integração do design system

## Instalação externa pelo npm

Os quatro pacotes `@dvmarques/admin-ds-*` estão publicados no npm. Para uma aplicação React/Next.js App Router, escolha os pacotes necessários e os respectivos peers; os manifests dos pacotes React exigem React e React DOM `^19.0.0` (somente React 19; React 18 e majors futuras não são suportadas). Atualize React e React DOM juntos antes de migrar para uma versão do ADS com esse contrato; se não puder migrar, mantenha uma versão anterior compatível do ADS. A aplicação de demonstração usa Next.js 16/React 19; **isso é uma combinação testada no projeto, não garantia de suporte para todas as versões de Next.js**.

```bash
# UI básica: tokens + components
npm install @dvmarques/admin-ds-tokens @dvmarques/admin-ds-components

# Apenas se precisar das composições administrativas
npm install @dvmarques/admin-ds-admin

# Apenas se precisar do realce de código (Shiki isolado)
npm install @dvmarques/admin-ds-highlighted-code

# Apenas se precisar de AdsMaskedInput no subpath components/masked-input
npm install react-imask
```

**Versões e reprodução:** os exemplos fixados abaixo reproduzem a versão de referência `0.1.1` e não são atualizados automaticamente a cada release. Para instalar a versão atual, use os comandos sem pin acima; para reproduzir outra versão, confira-a no registry e fixe o mesmo número nos pacotes selecionados:

```bash
npm install @dvmarques/admin-ds-tokens@0.1.1 @dvmarques/admin-ds-components@0.1.1
# Se precisar de composições:
npm install @dvmarques/admin-ds-admin@0.1.1
# Se precisar de realce:
npm install @dvmarques/admin-ds-highlighted-code@0.1.1
```

O pacote `admin` declara `components` como peer obrigatório; para o shell, instale explicitamente `tokens`, `components` e `admin`. O `highlighted-code` é independente de `admin` e `components`, mas usa tokens e contém suas próprias dependências Shiki. O peer opcional `react-imask (^7.6.1)` só se aplica a quem importa `@dvmarques/admin-ds-components/masked-input`. Não configure Tailwind CSS nem faça import de `src/`, aliases internos ou workspaces no consumidor.

| Pacote                                 | CSS público                                       | Responsabilidade               |
| -------------------------------------- | ------------------------------------------------- | ------------------------------ |
| `@dvmarques/admin-ds-tokens`           | `@dvmarques/admin-ds-tokens/styles.css`           | Tokens/temas                   |
| `@dvmarques/admin-ds-components`       | `@dvmarques/admin-ds-components/styles.css`       | Primitivas, formulários e UI   |
| `@dvmarques/admin-ds-admin`            | `@dvmarques/admin-ds-admin/styles.css`            | Shell e fluxos administrativos |
| `@dvmarques/admin-ds-highlighted-code` | `@dvmarques/admin-ds-highlighted-code/styles.css` | Realce opcional de código      |

### Exemplo mínimo — App Router sem imports internos

`app/layout.tsx` carrega CSS global **em ordem** (tokens, components e depois admin/realce se utilizados):

```tsx
import '@dvmarques/admin-ds-tokens/styles.css';
import '@dvmarques/admin-ds-components/styles.css';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="pt-BR" data-theme="light">
			<body>{children}</body>
		</html>
	);
}
```

`app/page.tsx` usa Client Component só onde existe interatividade:

```tsx
'use client';

import { useState } from 'react';
import { AdsButton } from '@dvmarques/admin-ds-components';

export default function Page() {
	const [count, setCount] = useState(0);
	return (
		<main>
			<AdsButton onClick={() => setCount((n) => n + 1)}>Total: {count}</AdsButton>
		</main>
	);
}
```

Para compor `AdsAdminShell`, importe `@dvmarques/admin-ds-admin/styles.css` depois de `components/styles.css` no layout. Para realce, importe o CSS de `highlighted-code` depois de tokens e use `AdsHighlightedCodeSnippet` somente no cliente. Elementos sem eventos podem ficar em Server Components **quando a API o permitir**; callbacks, hooks, efeitos e renderizações de portal exigem fronteiras Client. O exemplo acima é um caso mínimo estático de tema claro; não implementa persistência.

## Locale, labels e density: AdsProvider

`AdsProvider` (de `@dvmarques/admin-ds-components`) define, para a subárvore, o `locale` (padrão `pt-BR`), os textos de interface (`labels`, override parcial por componente e por chave sobre os padrões pt-BR) e a `density` padrão de tabelas e paginação (`comfortable` ou `compact`). Ele não renderiza DOM próprio e é opcional: sem provider, cada componente mantém exatamente o comportamento e os padrões atuais. A prop local de cada componente (`labels`, `locale`, `density`) continua vencendo o provider por chave, e providers aninhados herdam do externo sobrescrevendo parcialmente. As traduções são do consumidor: o design system não traz catálogos de mensagens nem decide o idioma da aplicação.

```tsx
'use client';

import { AdsDatePicker, AdsPagination, AdsProvider } from '@dvmarques/admin-ds-components';
import { AdsSmartTable } from '@dvmarques/admin-ds-admin';

export function CustomersPage() {
	return (
		<AdsProvider
			density="compact"
			labels={{
				pagination: {
					next: 'Next page',
					nextText: 'Next',
					previous: 'Previous page',
					previousText: 'Previous',
				},
				smartTable: { emptyTitle: 'No records found' },
			}}
			locale="en-US"
		>
			<AdsDatePicker aria-label="Date" />
			<AdsSmartTable caption="Customers" columns={columns} getRowId={(row) => row.id} rows={rows} />
			<AdsPagination onPageChange={setPage} page={page} pageCount={pageCount} />
		</AdsProvider>
	);
}
```

As chaves de `labels` são os nomes dos componentes sem o prefixo `Ads`, em camelCase: `datePicker`, `pagination`, `themeControl`, `timePicker` e `toast` (pacote `components`) e `accountMenu`, `bulkActionBar`, `filterBar`, `notificationCenter`, `organizationSwitcher`, `smartTable` e `stepForm` (pacote `admin`). Importar qualquer coisa de `@dvmarques/admin-ds-admin` carrega a tipagem das chaves administrativas em `AdsLabels`; sem esse import, elas funcionam em runtime, mas o TypeScript as rejeita. Componentes do consumidor leem os valores efetivos com `useAdsContext()` (`locale`, `density` e os overrides de `labels` acumulados), que sem provider retorna os padrões sem erro.

O `locale` do provider vale para `AdsDatePicker`, `AdsNumberInput`, `AdsFilterBar`, `AdsNotificationCenter`; a prop `locale` local vence onde existe. `AdsSparkline` mantém o formatador padrão pt-BR e a prop `formatValue`, para preservar seu contrato de Server Component. Sem provider e sem prop, o `AdsNotificationCenter` continua formatando datas no locale do runtime, como antes. A `density` do provider vale para `AdsTable`, `AdsSmartTable` e `AdsPagination` sem prop local; sem provider definindo densidade, a tabela continua herdando `data-density` de um ancestral. Textos que hoje não têm prop `labels` (por exemplo os de `AdsPasswordInput` e `AdsConfirmDialog`) e os `labels` de dados de `AdsSparkline` não são afetados pelo provider.

`AdsProvider` é um Client Component: coloque-o numa fronteira cliente (por exemplo um componente `Providers` importado pelo layout) e passe os filhos normalmente — Server Components filhos continuam renderizando no servidor por composição. Só a raiz `AdsTable` também é Client Component desde esta fundação, para ler a density do contexto; filhos e conteúdo continuam podendo vir do servidor, mas props-função passadas a ela (por exemplo handlers em `containerProps`) precisam nascer numa fronteira cliente. As partes apresentacionais da tabela — `AdsTableHead`, `AdsTableBody`, `AdsTableRow`, `AdsTableHeader`, `AdsTableCell` e `AdsTableCaption` — não mudaram de fronteira: continuam utilizáveis em Server Components, sozinhas ou como filhos de `AdsTable` por composição, sem wrapper DOM novo.

## Tema, fonte e hidratação

Os tokens respeitam `data-theme="light"` e `data-theme="dark"`; sem atributo explícito, o CSS acompanha `prefers-color-scheme`. `AdsThemeControl` apresenta a preferência `light/dark/system`, mas a aplicação precisa persistir a escolha, resolver `system` contra o ambiente e aplicar o tema efetivo. Em SSR, o servidor não sabe necessariamente o esquema local do sistema; o admin demo usa fallback inicial claro e script antes da primeira pintura, com comportamento diferente na exportação estática. Copiar apenas o controle visual não copia esse gerenciamento. Revise a política CSP e teste hidratação em claro/escuro.

A pilha de fontes começa pela **Inter**, mas os pacotes não distribuem a fonte. O consumidor pode carregar a Inter via `next/font` ou definir a própria fonte por tokens, mantendo licenças de terceiros. Para sobrescritas de tema use `[data-theme='light']`/`[data-theme='dark']` também fora de `:root`, pois overlays portados recebem tema no próprio contêiner.

Consulte [ThemeControl e Sistema](#controle-de-preferência-claro-escuro-e-sistema), [tokens/identidade](visual-identity.md), [API detalhada](https://dvmarques.github.io/admin-design-system/storybook/) e [limitações por componente](limitations.md). A [publicação npm](release-process.md) é separada do deploy Demo/Storybook via GitHub Pages.

## Referência de API e exemplos

A [referência técnica no Storybook](https://dvmarques.github.io/admin-design-system/storybook/) documenta props, tipos e exemplos dos exports públicos; a [Demo](https://dvmarques.github.io/admin-design-system/) ilustra uma aplicação. Os contratos são os de `package.json#exports`, não o arranjo de arquivos do monorepo. Abaixo estão orientações aprofundadas por componente, sem substituir o Storybook.

## Feedback persistente: AdsAlert

Use `AdsAlert` para mensagens **inline**, sem timeout e sem portal, como erros de formulário e retorno de operações. Diferentemente de `AdsToast`, permanece no fluxo da página. `appearance="compact"` é o padrão; `appearance="callout"` aumenta o destaque visual. Variantes: `info`, `success`, `warning` e `error`.

```tsx
'use client';
import { useState } from 'react';
import { AdsAlert, AdsButton } from '@dvmarques/admin-ds-components';

export function Feedback() {
	const [open, setOpen] = useState(true);
	return (
		<>
			<AdsButton onClick={() => setOpen(true)}>Mostrar aviso</AdsButton>
			<AdsAlert
				variant="warning"
				appearance="callout"
				title="Revise os dados"
				open={open}
				dismissible
				onClose={() => setOpen(false)}
				actions={
					<AdsButton size="sm" onClick={() => setOpen(false)}>
						Entendi
					</AdsButton>
				}
			>
				Existem campos que precisam ser revisados.
			</AdsAlert>
		</>
	);
}
```

Sem `open`, o componente controla internamente o fechamento e `defaultOpen` define apenas o estado inicial; depois de fechado não há como reabrir nesse modo. Para reabrir (ou iniciar oculto e exibir depois), use o modo controlado com `open`. Com `open`, `onClose` solicita o fechamento e o consumidor deve atualizar o estado. Cada variante tem um ícone padrão distinto (`info`, `check`, `alertTriangle`, `alertCircle`). Use `icon={null}` para ocultar o ícone ou passe um `ReactNode` personalizado. `dismissible` é opcional (padrão `false`); `closeLabel` personaliza o nome acessível do botão. O botão de fechar não submete formulários.

Por padrão, `error` usa `role="alert"` e as demais variantes usam `role="status"`; o consumidor pode sobrescrever `role` conforme a urgência real. Evite remontar a mesma mensagem repetidamente, pois isso pode gerar anúncios duplicados. Algumas combinações de leitor de tela não anunciam uma região `status` que já nasce com conteúdo; para mensagens que exigem atenção imediata, use a variante `error` ou mova o foco. Ao fechar pelo botão, o foco não se perde: ele vai para o elemento passado em `returnFocusRef` (por exemplo, o campo ou botão que originou a mensagem) ou, sem ele, para o próximo elemento focável após o alerta (ou o último antes dele). O foco só é movido se o botão de fechar o tinha e nenhum outro elemento o assumiu. Traduções de códigos e estados específicos de negócio pertencem aos adaptadores das aplicações consumidoras, não ao design system.

## Notificações transitórias: AdsToastProvider e useAdsToast

Para retorno transitório de operações (salvou, falhou, excluiu com Desfazer), monte `AdsToastProvider` uma vez na raiz — dentro do `AdsProvider`, se houver, para herdar `labels.toast` — e dispare de qualquer descendente com `useAdsToast()`. `show`/`info`/`success`/`warning`/`error` retornam o `id` do toast; `dismiss(id)` remove e `update(id, options)` atualiza no lugar. Usar o hook sem provider lança erro. O `AdsToast` declarativo continua disponível para um toast isolado controlado pela tela, sem provider.

```tsx
'use client';

import { AdsButton, AdsToastProvider, useAdsToast } from '@dvmarques/admin-ds-components';

function SaveButton() {
	const toast = useAdsToast();
	async function save() {
		const id = toast.info('Salvando registro…', { dismissible: false, duration: null });
		try {
			await persist();
			toast.update(id, { message: 'Registro salvo.', variant: 'success' });
		} catch {
			toast.update(id, { message: 'Falha ao salvar. Tente novamente.', variant: 'error' });
		}
	}
	return <AdsButton onClick={save}>Salvar</AdsButton>;
}

export function Providers({ children }: { children: React.ReactNode }) {
	return (
		<AdsToastProvider position="bottom-right">
			<SaveButton />
			{children}
		</AdsToastProvider>
	);
}
```

A pilha mostra no máximo `maxVisible` toasts (padrão 4); os excedentes aguardam em fila, fora do DOM, e são promovidos em ordem de chegada — o temporizador de cada um só começa na exibição. O auto-dismiss padrão é `duration` do provider (5000 ms), sobrescrevível por toast; `null` ou `Infinity` mantém o toast até o descarte manual. Hover ou foco dentro do toast pausa a contagem e a saída retoma pelo tempo restante. No `update`, informar `duration` reinicia o temporizador com esse valor; sem `duration`, mudar a variante adota o padrão do provider (é o que faz o carregamento persistente virar sucesso que expira) e manter a variante preserva a duração, reiniciando a contagem. `dismiss`/`update` de id desconhecido ou já removido são no-op, então uma operação assíncrona pode concluir depois do descarte manual sem erro. Disparar com `id` explícito já existente substitui o conteúdo no lugar, mantendo a posição na fila (útil para deduplicar avisos repetidos).

`action: { label: 'Desfazer', onAction }` exibe um controle com esse nome acessível; acioná-lo executa `onAction` e dispensa o toast. `onDismiss` é chamado uma única vez em qualquer remoção (timeout, fechar, ação ou `dismiss`), mas não na desmontagem do provider nem quando um `id` repetido substitui o conteúdo. `position` aceita os quatro cantos e os centros superior/inferior (`bottom-right` é o padrão, o canto do `AdsToast` solo); em telas estreitas a pilha ocupa a largura disponível. Enquanto há toasts visíveis, a pilha é um landmark nomeado por `labels.toast.region` (padrão `Notificações`), descobrível por navegação de landmarks; vazia, nenhum landmark é exposto. Se a pilha ficar mais alta que a viewport, ela rola verticalmente dentro da altura disponível (sem overflow horizontal): só então a região vira focável por teclado (tab stop próprio), e a rolagem também responde a toque e roda sobre os toasts. Providers aninhados têm pilhas independentes e vale o mais interno — o recomendado é um único provider na raiz.

O anúncio é separado da superfície visual: o provider mantém duas regiões anunciadoras persistentes e inicialmente vazias na camada de toast — assertiva (`role="alert"`) para erro e polida (`role="status"`) para as demais variantes — e os toasts visuais da pilha não são regiões vivas, então não há anúncio duplicado. Cada toast visível ocupa um nó na região da sua severidade, o que preserva mensagens simultâneas e repetidas; toast em fila só anuncia ao ser promovido, e `update` que muda mensagem ou variante reanuncia (inclusive mudando de região). Por padrão, o texto anunciado é extraído do texto apresentado da mensagem renderizada, sem clonar interativos (um link da mensagem entra como texto e continua operável no toast visual) e sem incluir os rótulos de ação/fechar. Para conteúdo rico, só com ícone ou com anúncio diferente do visual, passe `announcement: 'texto'` no disparo ou no `update` (`announcement: ''` suprime o anúncio; `announcement: null` no `update` volta à extração). Limitações: a extração lê o DOM no disparo, na promoção e no `update` — conteúdo que muda sozinho depois, sem `update`, não é reanunciado; `update` com o mesmo texto e a mesma variante também não reanuncia, e um `announcement` explícito anterior é mantido se o `update` trocar só a mensagem — e a validação com tecnologia assistiva real (leitores de tela e navegadores) segue pendente; os testes cobrem o contrato de DOM/regiões e o axe, não a fala efetiva. O `AdsToast` solo mantém o anúncio na própria superfície, como antes.

Nada rouba o foco, inclusive com um modal aberto (pilha e regiões anunciadoras não ficam inertes). Hover e foco pausam o auto-dismiss de forma independente. Se um `update` remover o controle focado (`action: null`, `dismissible: false` ou troca da mensagem), o foco vai para outro controle elegível do mesmo toast (ação e fechar primeiro, depois os interativos da mensagem em ordem de tabulação; candidato oculto, inerte ou desabilitado — inclusive por `fieldset` — é pulado) ou volta ao elemento focado quando o toast foi disparado, se ainda existir — sem roubar o foco de quem já mudou para outro elemento — e a contagem reinicia pela duração cheia. Restaurar o controle removido não rouba o foco de volta, e refocá-lo pausa a contagem de novo, retomando pelo tempo restante ao sair. Ao dispensar um toast que contém o foco, o foco também volta a quem o disparou.

Com um modal (`AdsDialog`/`AdsDrawer`) aberto, o `Tab` continua preso ao modal e não alcança os toasts: use **`F6`** para alternar o foco entre a camada modal e as notificações, e **`Shift+F6`** para o caminho inverso (navegação por regiões). Dentro das notificações, `Tab`/`Shift+Tab` ciclam só entre os controles dos toasts (ação, fechar, interativos da mensagem e a região rolável, quando houver), sem liberar o foco para o resto da página, que permanece inerte. Voltar com `F6`/`Shift+F6` retorna ao elemento do modal de onde você saiu; se ele tiver sido removido ou desabilitado, o retorno cai no primeiro controle do modal (ou no painel). Dispensar o toast pelas notificações devolve o foco a quem o disparou; se a origem estiver inerte (disparada da página antes do modal) ou desconectada, o retorno é para esse mesmo elemento lembrado do modal. Com mais de uma região de notificação (pilha do provider e `AdsToast` solo, por exemplo), `F6`/`Shift+F6` ciclam modal → pilha → solo → modal. Sem modal aberto, ou sem toast operável, o `F6` não é interceptado e continua do navegador; `Ctrl`/`Alt`/`Meta+F6` também não são assumidos, e `Escape` nas notificações continua fechando o modal e devolvendo o foco a quem o abriu. Para o atalho ser descobrível, mencione-o onde o diálogo dispara toasts com ação — por exemplo na `description` do diálogo: "Use F6 para alternar entre o diálogo e as notificações". Em teclados onde as teclas de função exigem `Fn`, vale a combinação equivalente da plataforma. A validação desse percurso com tecnologia assistiva real segue pendente, como a do anúncio. O nome acessível do fechar vem de `labels.toast.close` do `AdsProvider`, com o `closeLabel` do toast vencendo (o mesmo vale para o `AdsToast` solo). Não use toast como único registro de erro que exige ação: para isso, combine com `AdsAlert` inline ou com o estado da tela.

## Valores numéricos e monetários: AdsNumberInput

Use `AdsNumberInput` para preço, desconto, quantidade e medidas, em vez de montar símbolo de moeda com `AdsInputGroup` + `AdsInput` de texto. `format` aceita `currency` (moeda `BRL` por padrão, troque com `currency`), `percent`, `decimal` (padrão) e `integer`, formatados com `Intl.NumberFormat` no locale do `AdsProvider` (a prop `locale` local vence). O valor é numérico: `value`/`defaultValue` são `number | null` (vazio é `null`, nunca `0`) e `onValueChange` emite o número a cada edição válida e no commit. **Percentual usa fração**, como o `Intl`: `0.15` exibe `15%` e digitar `20` emite `0.2`; a edição acontece em pontos percentuais.

Durante a edição o texto é livre, mas a gramática é estrita: ao focar, símbolo e milhar saem; digitação e colagem aceitam vírgula ou ponto, o símbolo/código da moeda configurada, `%` no percentual, espaços nas bordas e separadores de milhar (`R$ 1.234,56` colado vira `1234.56`), e qualquer outro caractere invalida o texto inteiro — nada é removido em silêncio (`abc123` não vira `123`). Precedência dos separadores: o decimal do locale é sempre decimal e só aparece uma vez (`1,2,3` em pt-BR é inválido); o separador de milhar do locale forma agrupamento quando ele é válido, então `1.234` em pt-BR é `1234`; fora de um agrupamento válido, um único separador de milhar é aceito como decimal alternativo (`1234.56` em pt-BR). No blur ou Enter, o valor é arredondado às casas do formato (`minimumFractionDigits`/`maximumFractionDigits`), limitado a `min`/`max` — e a zero com `allowNegative={false}` — e reformatado; texto inválido marca `aria-invalid` e o commit restaura o valor de quando o campo ganhou foco. Setas ↑/↓ aplicam `step` (padrão `1`, ou `0.01` em percentual; Shift multiplica por 10), sem steppers visuais. Com `name`, o formulário recebe o valor bruto numérico em campo oculto. Para máscara durante a digitação (telefone, documento), continue com `AdsMaskedInput`.

```tsx
import { useState } from 'react';
import { AdsField, AdsNumberInput } from '@dvmarques/admin-ds-components';

export function PriceFields() {
	const [price, setPrice] = useState<number | null>(1234.5);
	const [discount, setDiscount] = useState<number | null>(0.15);
	return (
		<>
			<AdsField label="Preço">
				<AdsNumberInput format="currency" min={0} onValueChange={setPrice} value={price} />
			</AdsField>
			<AdsField description="0,15 exibe 15%." label="Desconto">
				<AdsNumberInput
					format="percent"
					max={1}
					min={0}
					onValueChange={setDiscount}
					value={discount}
				/>
			</AdsField>
		</>
	);
}
```

## Contexto perigoso e permissão: AdsContextBanner e AdsPermissionNotice

Use `AdsContextBanner` no topo da página ou do shell para sinalizar o contexto em que a pessoa está operando — ambiente de homologação (`variant="warning"`, padrão), impersonação (`variant="danger"`) ou somente leitura (`variant="info"`) — antes que uma ação seja tomada por engano. Ele reutiliza `AdsAlert` (tokens, ícone, fechamento e foco), mas **não é dispensável por padrão**: um contexto perigoso precisa continuar visível enquanto durar. Só use `dismissible` quando esconder o aviso for seguro. `actions` recebe a saída do contexto, como encerrar a impersonação. O banner nunca move o foco; `danger` usa `role="alert"` e as demais variantes `role="status"`, como `AdsAlert`. Para um aviso puramente persistente, que não deve ser anunciado como região live a cada página, passe `role="note"`.

```tsx
import { AdsButton, AdsContextBanner } from '@dvmarques/admin-ds-components';

export function ImpersonationBanner({ onLeave }: { onLeave: () => void }) {
	return (
		<AdsContextBanner
			actions={
				<AdsButton onClick={onLeave} size="sm" variant="secondary">
					Sair da impersonação
				</AdsButton>
			}
			title="Você está agindo como outra pessoa"
			variant="danger"
		>
			As ações serão registradas em nome da conta acessada.
		</AdsContextBanner>
	);
}
```

Para uma ação bloqueada por falta de permissão, use `AdsPermissionNotice`: ele explica o bloqueio e oferece solicitar acesso, em vez de apenas desabilitar ou esconder o controle sem explicação. Nomeie a ação bloqueada e o acesso necessário no conteúdo; `onRequestAccess` mostra o botão "Solicitar acesso" (`requestAccessLabel` personaliza o texto) e `actions` aceita ações extras. A biblioteca não conhece o modelo de permissões da aplicação: decidir quem pode fazer o quê e o que a solicitação dispara continua com o consumidor.

```tsx
import { AdsPermissionNotice } from '@dvmarques/admin-ds-components';

export function ApprovePaymentsNotice({ onRequestAccess }: { onRequestAccess: () => void }) {
	return (
		<AdsPermissionNotice onRequestAccess={onRequestAccess}>
			Você não tem permissão para aprovar pagamentos. Solicite acesso ao perfil financeiro para
			continuar.
		</AdsPermissionNotice>
	);
}
```

## Breadcrumb persistente no shell

Passe uma composição React pela prop opcional `breadcrumb` de `AdsAdminShell.Main`. A faixa acompanha o header nos layouts standard e sidebar-header, inclusive na rolagem móvel. A aplicação fornece os itens, links e página atual; o shell não consulta o roteador.

```tsx
import { AdsAdminShell } from '@dvmarques/admin-ds-admin';
import { AdsBreadcrumb } from '@dvmarques/admin-ds-components';

export function Main() {
	return (
		<AdsAdminShell.Main
			breadcrumb={
				<AdsBreadcrumb
					aria-label="Trilha de navegação"
					items={[{ label: 'Início', href: '/' }, { label: 'Clientes' }]}
				/>
			}
		>
			<h1>Clientes</h1>
		</AdsAdminShell.Main>
	);
}
```

Sem trilha, omita a prop ou passe `null`/`false`; o layout anterior permanece. Um elemento React que internamente retorna `null` ainda é uma composição fornecida: decida a ausência no consumidor. Use os entrypoints e estilos públicos já importados no layout. Os overrides de background e texto do header também alcançam a faixa; o consumidor permanece responsável por contraste e pelos links do roteador. Os links da faixa permanecem sublinhados inclusive quando a cor do header é personalizada. O contêiner `.ads-admin-shell-main-content` permanece na árvore com ou sem faixa: alternar a prop não remonta os filhos nem reinicia estado e efeitos. Sem faixa, o contêiner não cria caixa de layout (`display: contents`); com faixa, preserva o gutter. O landmark main continua único. Se o CSS do consumidor seleciona filhos DOM diretos de Main, adapte o seletor ao contêiner estável ou a descendentes. Para personalizar o padding, defina `--ads-admin-shell-content-padding` no shell ou em Main, em vez de aplicar padding diretamente ao landmark; a variável também alinha a faixa e o conteúdo. Overrides diretos do padding de Main podem somar espaçamento externo à faixa.

Um skip link direcionado ao id de Main chega ao landmark antes da trilha; Tab segue para os links do breadcrumb e depois para o conteúdo. A altura real do header é medida após hidratação; no SSR móvel, o offset inicial usa 4rem até a medição (um header de altura diferente pode provocar um ajuste inicial).

## Navegação hierárquica da sidebar

Dentro de `AdsAdminShell.Sidebar`, use `AdsAdminShell.Navigation` como raiz,
`NavigationSection label="Componentes"` como seção não interativa,
`NavigationGroup label="Básicos" icon={...}` como categoria expansível e
`NavigationItem` envolvendo um link nativo ou do roteador. As partes e os tipos
`AdsAdminShellNavigation*Props` são públicos no pacote admin; os estilos já são
distribuídos em `@dvmarques/admin-ds-admin/styles.css`.

As seções usam `role="group"` com `aria-labelledby` vinculado ao título por um id único, inclusive entre instâncias e durante hidratação.

O grupo usa `details/summary`: Tab move o foco e Enter/Espaço alternam a expansão.
Para controlar a abertura, passe `open` e `onToggle`; omitir `open` permite o
comportamento nativo. O consumidor aplica `aria-current="page"` no link e decide
quando abrir o grupo de destino. No desktop recolhido, acionar o ícone expande
a sidebar e abre o grupo. As partes usam o contexto de `AdsAdminShell` e não
dependem do roteamento Next.js.

Para reduzir apenas o espaçamento entre blocos na sidebar desktop recolhida,
use `<AdsAdminShell.Navigation collapsedDensity="compact">`. O padrão é
`default`, e os alvos de interação mantêm a altura mínima de 44 px.
Passe `active={hasCurrentChild}` ao `NavigationGroup` para destacar o grupo
no desktop recolhido. Calcule esse valor na aplicação, independentemente de
`open`; o grupo não recebe `aria-current` e o link atual continua sendo o
único destino marcado. Na sidebar expandida e no mobile, o grupo mantém o
visual de disclosure e o espaçamento padrão. No Admin Demo, as páginas de
componentes do catálogo exemplificam a opção compacta, enquanto a visão geral
preserva a densidade padrão.

Veja a story **Layout/Admin Shell — Navegação com
seções, grupos e itens** e `/catalogo/admin-shell`.

## Temas

Defina o tema no elemento raiz da aplicação:

```html
<html data-theme="dark"></html>
```

Os valores aceitos são `light` e `dark`. Sem o atributo, os tokens usam a
preferência `prefers-color-scheme` do sistema. A aplicação é responsável por
persistir a preferência e aplicá-la antes da hidratação quando necessário.

### Cores específicas da sidebar e do header

O Admin Shell permite sobrescrever cores da sidebar e do header principal sem
alterar os tokens globais. Todos os tokens abaixo são opcionais e usam fallback
dinâmico. Nenhum valor padrão adicional é definido.

```text
--ads-sidebar-background         -> --ads-color-surface-raised
--ads-sidebar-text               -> --ads-color-text
--ads-sidebar-text-muted         -> --ads-color-text-muted
--ads-sidebar-hover-background   -> --ads-color-surface-hover
--ads-sidebar-active-background  -> --ads-color-surface-selected
--ads-sidebar-active-text        -> --ads-color-on-surface-selected
--ads-sidebar-active-indicator   -> --ads-color-primary
--ads-sidebar-border             -> --ads-color-border
--ads-sidebar-header-background  -> --ads-sidebar-background
                                    ou --ads-color-surface-raised
--ads-header-background          -> --ads-color-surface
--ads-header-text                -> --ads-color-text
--ads-header-border              -> --ads-color-border
```

O token `--ads-sidebar-active-background` já existia e continua compatível.
Personalize a aplicação carregando seu CSS depois dos pacotes:

```css
[data-theme='light'] {
	--ads-sidebar-background: #eaf2ff;
	--ads-sidebar-active-background: #cfe0ff;
}

[data-theme='dark'] {
	--ads-header-background: #192c46;
	--ads-header-text: #f8fafc;
}
```

As cores dos exemplos não alteram os defaults da biblioteca. Sem override, a
sidebar e o header continuam seguindo os tokens globais atuais. A sidebar
desktop e o Drawer móvel aceitam o fundo específico; o contêiner da navegação
dentro do Drawer permanece transparente e o cabeçalho móvel é transparente
por padrão, exceto quando `--ads-sidebar-header-background` é definido.

Use `[data-theme='light']` e `[data-theme='dark']` no CSS global para incluir
o Drawer portado. Uma variável definida somente em um contêiner local não
alcança necessariamente um portal. Os tokens específicos alteram os elementos
do shell; componentes compostos dentro dele podem ter tokens próprios.
Ao personalizar, valide contraste, hover, seleção e foco nos dois temas.

Detalhes do contrato:

- Além dos nomes acima, o controle lateral e as barras de rolagem possuem
  tokens próprios (veja a seção seguinte). Outras variáveis `--ads-sidebar-*`
  (`-header-min-height`, `-toggle-size`, `-selection-size`,
  `-compact-content-width`, `-scrollbar-size`) são internas de layout e não
  devem ser sobrescritas.
- `--ads-header-text` define a cor herdada pelo header principal; filhos com cor
  própria (por exemplo, botões e ícones de componentes) não são afetados.
- `--ads-sidebar-text` e `--ads-sidebar-text-muted` valem para a sidebar
  expandida, recolhida, o cabeçalho da sidebar e o Drawer móvel. O anel de foco
  continua `--ads-color-focus-ring` e não possui token específico.
- Sob `prefers-contrast: more`, os tokens globais ganham valores de maior
  contraste. Um override específico definido pela aplicação prevalece sobre
  eles; a aplicação responde pelo contraste das cores escolhidas.
- Em `forced-colors: active`, as cores do sistema substituem os tokens.

### Controle lateral e barras de rolagem do shell

No desktop com `layout="sidebar-header"`, o botão de recolher usa por padrão
`--ads-color-surface-raised` e `--ads-color-text`, mesmo se apenas o fundo da
sidebar for personalizado. No hover usa `--ads-color-surface-hover`.

**Mudança do visual padrão:** antes, o fundo do botão seguia
`--ads-sidebar-header-background` (ou `--ads-sidebar-background`) e o hover
seguia `--ads-sidebar-hover-background`. Esses tokens continuam valendo para o
restante da sidebar, mas deixaram de afetar o botão. Para recuperar o visual
anterior, defina os tokens do botão a partir deles, no mesmo escopo em que a
sidebar é personalizada:

```css
.meu-shell {
	--ads-sidebar-toggle-background: var(
		--ads-sidebar-header-background,
		var(--ads-sidebar-background, var(--ads-color-surface-raised))
	);
	--ads-sidebar-toggle-hover-background: var(
		--ads-sidebar-hover-background,
		var(--ads-color-surface-hover)
	);
}
```

As variáveis públicas opcionais são:

- `--ads-sidebar-toggle-background`: fundo do botão.
- `--ads-sidebar-toggle-text`: cor da seta.
- `--ads-sidebar-toggle-hover-background`: fundo no hover; se omitido, usa o
  fundo personalizado do botão ou a superfície de hover do tema.
- `--ads-sidebar-scrollbar-color`: par CSS de cores (indicador, trilho) da navegação.
- `--ads-admin-shell-main-scrollbar-color`: par CSS de cores do conteúdo principal.
- `--ads-sidebar-scrollbar-width`: `auto` (padrão) ou `thin` (opcional).

`--ads-sidebar-scrollbar-width` é a API pública: define `scrollbar-width` da
navegação. `--ads-sidebar-scrollbar-size` é interna e não deve ser
sobrescrita: o shell mede, em pixels, a largura real da calha da navegação
(depende de navegador, SO e da largura escolhida) para alinhar a marca aos
ícones com a sidebar recolhida.

Exemplo de sidebar escura com conteúdo claro, escopado a um shell:

```css
[data-theme='light'] .meu-shell {
	--ads-sidebar-background: #223344;
	--ads-sidebar-text: #f8fafc;
	--ads-sidebar-text-muted: #e2e8f0;
	--ads-sidebar-toggle-background: #223344;
	--ads-sidebar-toggle-text: #f8fafc;
	--ads-sidebar-toggle-hover-background: #354b65;
	--ads-sidebar-scrollbar-color: #a0aec0 #223344;
	--ads-admin-shell-main-scrollbar-color: #64748b #f8fafc;
}
```

Configure pares com contraste mínimo de 3:1 entre seta e fundo (inclusive
hover) e entre indicador e trilho. Confira também o foco sobre as superfícies
personalizadas. Prefira largura `auto`: `thin` reduz a área de interação de
acordo com o navegador/SO; nunca use `none` para esconder o indicador.

Sem overrides, o shell não declara a cor das barras: a navegação e o conteúdo
herdam o `scrollbar-color` do ancestral (por exemplo, definido em `:root`,
`html` ou `body`), e a largura permanece nativa. Em `forced-colors: active`
ou `prefers-contrast: more`, o shell ignora os tokens de barra e de botão,
herdando o ancestral (nativo, se não houver) e usando o par semântico do botão. A personalização usa propriedades CSS
nativas, sem pseudo-elementos proprietários; navegadores sem suporte mantêm
o comportamento nativo. O SO pode usar barras sobrepostas ou escondê-las
quando inativas. A cor pode ser herdada por regiões roláveis internas; se
necessário, defina `scrollbar-color: auto` nessas regiões. O Drawer móvel e a
rolagem da página não são modificados.

### Controle de preferência: Claro, Escuro e Sistema

`AdsThemeControl` oferece as três preferências (`light`, `dark` e `system`). Ele
só apresenta e **emite** a escolha: a biblioteca não impõe provider, persistência,
roteador nem acesso ao DOM global. A aplicação guarda a preferência, resolve
`system` e aplica o tema efetivo (`light` ou `dark`) em `data-theme`.

```tsx
'use client';
import { AdsThemeControl, type AdsThemePreference } from '@dvmarques/admin-ds-components';

type Props = {
	preference: AdsThemePreference;
	onChange: (value: AdsThemePreference) => void;
};

export function HeaderThemeControl({ preference, onChange }: Props) {
	return <AdsThemeControl value={preference} onValueChange={onChange} />;
}
```

- `variant="menu"` (padrão): botão compacto só com ícone que abre as opções.
  O gatilho mostra o ícone da **preferência** (sol, lua ou monitor) e, em Sistema,
  mantém o monitor mesmo quando o tema efetivo muda. `variant="group"` mostra as
  três opções inline.
- `optionDisplay="icon"` (padrão) usa só ícones, com nome acessível e tooltip;
  `optionDisplay="icon-text"` acrescenta o texto.
- `triggerVariant` (`secondary` por padrão) muda a aparência do botão do menu; `ghost` o deixa sem
  borda, como no cabeçalho do admin demo.
  No cabeçalho do admin demo o gatilho é só ícone (com tooltip) e o menu usa
  `optionDisplay="icon-text"`: ao abrir, cada opção mostra ícone e nome.
- Controlado (`value` + `onValueChange`) ou não controlado (`defaultValue`, padrão
  `system`). Mudanças externas atualizam o controle sem remontagem nem `key`, e o
  foco é preservado.
- `labels` (`group`, `light`, `dark`, `system`) personaliza nomes e tooltips; `tooltips={false}`
  desliga os tooltips; `disabled` e `className` seguem o padrão do projeto.
- Acessibilidade: o menu usa itens `menuitemradio` com `aria-checked`, o grupo usa
  `radiogroup` com `radio`; a opção ativa também recebe uma marca visual. Escape
  fecha o menu e devolve o foco ao gatilho; escolher uma opção também.

**Escolha do controle de tema.** Para oferecer as preferências Claro, Escuro e Sistema,
use `AdsThemeControl` (`defaultValue`/`value` e `onValueChange`) e resolva `system`
na aplicação. Se precisar apenas de alternância binária entre claro e escuro,
`ThemeToggle` permanece disponível com `initialTheme` e `onThemeChange`.
Nenhum dos controles persiste a preferência sozinho.

**Exemplo completo (admin demo).** O cabeçalho e as Preferências compartilham uma
única fonte de verdade nos atributos de `<html>` (`data-theme-preference` guarda a
escolha e `data-theme` o tema efetivo):

- a preferência é persistida no cookie `ads-theme` (`light`, `dark` ou `system`);
  cookies `light`/`dark` anteriores continuam válidos e a ausência de valor equivale a
  Sistema;
- `system` é resolvido por `prefers-color-scheme` e acompanhado enquanto estiver
  selecionado (o listener é removido ao sair); escolhas explícitas não são
  sobrescritas pelo sistema;
- um script inline no `<head>` aplica a preferência antes da primeira pintura em todos
  os builds. O servidor não conhece o esquema do sistema: com `system` ou sem cookie ele
  renderiza `data-theme="light"` como fallback e o script o corrige antes da pintura (se o
  script for bloqueado, por exemplo por CSP, o fallback `light` permanece). `<html>` usa
  `suppressHydrationWarning` por isso; o ícone do gatilho depende só da preferência e
  não diverge na hidratação;
- se o cookie não puder ser gravado, a escolha vale na sessão e a interface continua
  funcional.

## Fonte

A pilha tipográfica começa por `Inter`, mas a biblioteca não distribui a fonte. Carregue-a na
aplicação (em Next.js, com `next/font`) para que o texto renderize igual em todas as plataformas;
sem isso, o texto usa a fonte de sistema da pilha. Detalhes e exemplo em
[Identidade visual](visual-identity.md).

## Next.js App Router

Importe os estilos globais em `app/layout.tsx` e mantenha componentes
interativos, como `AdsThemeControl`, em um limite de Client Component. Tokens e
componentes puramente apresentacionais podem ser usados por Server Components.

### Tooltip, Popover e Dropdown nas bordas

Os painéis ancorados preferem o lado solicitado, invertem para o oposto quando
necessário e ajustam os dois eixos com margem de 8px. `data-placement` informa o
lado efetivo nos três componentes; a seta do Tooltip acompanha esse lado e o
centro do gatilho, respeitando os limites do painel. Nenhuma prop mudou.

Tooltip e Popover medem o gatilho visível (os elementos que o filho renderiza), não
o wrapper `ads-tooltip-anchor`/`ads-popover-anchor`. Assim, em contêineres flex ou
grid que esticam o wrapper (`align-items: stretch`), o painel e a seta continuam
centralizados no botão; gatilhos com vários elementos têm o painel posicionado pelo primeiro deles e a
troca do elemento do gatilho com o painel aberto reposiciona o painel. No Popover,
cliques em qualquer elemento do gatilho alternam a abertura; a área vazia do
wrapper esticado não alterna e conta como clique externo.

Os painéis acompanham alterações de tamanho da âncora/conteúdo, scroll de
ancestrais, resize e mudanças da viewport visual. As medidas usam CSS pixels
e posicionamento fixo no portal, sem somar o scroll da página. O portal é
montado após hidratação; as APIs do navegador só são usadas no cliente.

Se nenhum dos lados opostos comportar o conteúdo, escolhe-se o de maior espaço
e o painel pode sobrepor a âncora. Conteúdo maior que a viewport não pode ficar
inteiramente visível: limite as dimensões e ofereça rolagem no conteúdo quando
necessário. Evite transformar `html`/`body`, pois isso pode redefinir o bloco
de referência do posicionamento fixo.

O Storybook inclui `ExtremePositions`; o admin-demo oferece a rota
`/componentes/overlays` para testar lados, cantos, conteúdo dinâmico, temas,
resize, scroll e zoom usando apenas o CSS compilado dos pacotes.

## Admin Shell

O `AdsAdminShell`, de `@dvmarques/admin-ds-admin`, organiza header, navegação e conteúdo sem
assumir autenticação, autorização ou roteamento. Os links pertencem à aplicação
consumidora, que pode usar `a`, `next/link` ou sua própria abstração de navegação
dentro da sidebar.

```tsx
import '@dvmarques/admin-ds-tokens/styles.css';
import '@dvmarques/admin-ds-components/styles.css';
import '@dvmarques/admin-ds-admin/styles.css';
import { AdsAdminShell } from '@dvmarques/admin-ds-admin';

export default function AdminPage() {
	return (
		<AdsAdminShell>
			<AdsAdminShell.Header>
				<AdsAdminShell.NavigationTrigger />
				<AdsAdminShell.SidebarToggle />
				Minha aplicação
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar>
					<a href="/clientes">Clientes</a>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>Conteúdo da página</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}
```

### Paleta de comandos (Ctrl+K)

Passe `commandPalette` ao `AdsAdminShell` para ativar a paleta de comandos: o shell gerencia
abertura e recentes e registra Ctrl+K/Cmd+K (desligável com `shortcut={false}` dentro da
configuração). Sem a prop, nenhum listener global é instalado. Os grupos vêm da mesma navegação
estruturada da sidebar, como dados; `actions` acrescenta um grupo de ações. A busca filtra sem
acentos/caixa sobre label, descrição, `keywords` e grupo; recentes vivem em memória, sem
persistência automática (`recentIds`/`onRecentIdsChange` permitem controlar e persistir).
Selecionar chama o `onSelect` do item e o da configuração e fecha a paleta; item com `href` e
sem handlers navega pelo link nativo — com handlers, quem navega é a aplicação (o pacote não
conhece o roteador). Para composição manual, `AdsCommandPalette` (também
`AdsAdminShell.CommandPalette`) é controlado por `open`/`onOpenChange` e só registra o atalho
com `shortcut`. Textos pela chave `commandPalette` de `AdsLabels` no `AdsProvider` ou pela prop
`labels`.

```tsx
<AdsAdminShell
	commandPalette={{
		groups: [
			{
				label: 'Navegação',
				items: [
					{ id: 'clientes', label: 'Clientes', href: '/clientes', keywords: ['cadastro'] },
					{ id: 'configuracoes', label: 'Configurações', href: '/configuracoes' },
				],
			},
		],
		actions: [{ id: 'novo-cliente', label: 'Novo cliente', href: '/clientes/novo' }],
		onSelect: (item) => {
			if (item.href) router.push(item.href);
		},
	}}
>
	{/* header, body, sidebar, main */}
</AdsAdminShell>
```

### Estilos e dependências

Os estilos do shell ficam em `@dvmarques/admin-ds-admin/styles.css`, que deve ser importado
junto com `@dvmarques/admin-ds-tokens/styles.css` e `@dvmarques/admin-ds-components/styles.css`. Eles
usam apenas os tokens públicos `--ads-*`, portanto não exigem Tailwind no
consumidor. `@dvmarques/admin-ds-admin` declara `@dvmarques/admin-ds-components` como peer
dependency, pois reutiliza `AdsDrawer` na navegação móvel. A largura da sidebar
pode ser ajustada por `--ads-admin-shell-sidebar-width` e
`--ads-admin-shell-sidebar-width-collapsed`.

### Altura e rolagem no desktop

No layout desktop (a partir de `48rem`, o mesmo limite em que a sidebar substitui o
drawer), o shell ocupa a altura da viewport (`100dvh`, com `100vh` como fallback). O
header mantém a altura natural, mesmo que quebre linhas, e a área abaixo dele é dividida
entre a sidebar e `AdsAdminShell.Main`, que rolam de forma independente: a sidebar só
mostra barra de rolagem quando os itens excedem a altura disponível, e a página não rola
no uso padrão. Por isso o contêiner de rolagem do conteúdo é `AdsAdminShell.Main`, não a
janela: `window.scrollTo`, restauração de scroll da janela e elementos `sticky` do
conteúdo passam a se relacionar com o main. Não renderize o shell dentro de um contêiner
com altura própria e não use `position: fixed` para reposicionar a sidebar. No layout
móvel nada muda: a página rola e a navegação continua no drawer.

`AdsAdminShell.Main` recebe `tabIndex={0}` por padrão, para que a região rolável seja
alcançável pelo teclado mesmo sem conteúdo focável; passe `tabIndex` para sobrescrever.

### Conteúdo do header em telas estreitas

O header é um contêiner flex de uma única linha: o shell não quebra linha nem
esconde o conteúdo que a aplicação compõe nele. Em telas estreitas, como 390px,
componha o header com itens que possam encolher ou quebrar linha, por exemplo
agrupando as ações em um contêiner com `flex-wrap`, para que nenhum controle fique
cortado nem a página ganhe rolagem horizontal. `ThemeToggle` usa a fonte do design
system e mantém o rótulo em uma única linha, então ele depende desse contêiner para
quebrar de linha quando não couber. O gatilho compacto de `AdsThemeControl` ocupa 2,5 rem
quadrados e não exige essa quebra.

### Server Components e estado

Header, Body e Main permanecem compatíveis com Server Components. O estado do shell,
o trigger, o toggle e a sidebar ficam em um limite Client Component interno; não é
necessário transformar a página consumidora em cliente.

A sidebar desktop e o drawer mobile nunca são montados ao mesmo tempo, de modo que o
conteúdo de navegação existe em uma única instância. A decisão entre os dois layouts
usa `matchMedia` somente após a hidratação; o servidor e o primeiro render do cliente
sempre produzem o layout desktop, sem divergência de hidratação.

### Estado recolhido e navegação móvel

Há dois estados independentes, ambos com modo controlado e não controlado:

| Estado                 | Props                                                   | Efeito                                       |
| ---------------------- | ------------------------------------------------------- | -------------------------------------------- |
| Sidebar recolhida      | `collapsed`, `defaultCollapsed`, `onCollapsedChange`    | Somente a ocupação da sidebar desktop        |
| Navegação móvel aberta | `mobileOpen`, `defaultMobileOpen`, `onMobileOpenChange` | Somente a presença do drawer no layout móvel |

`collapsed` nunca compacta o drawer, e `mobileOpen` nunca altera `collapsed`. O shell
não converte o conteúdo da sidebar para uma versão compacta: use `useAdsAdminShell()`
dentro da sidebar para adaptar rótulos e ícones no desktop, mantendo nomes acessíveis.

Para o caso comum de esconder o texto dos itens na sidebar recolhida, aplique a classe
opcional `ads-admin-shell-sidebar-label` ao rótulo. Na sidebar desktop recolhida o texto
fica oculto só visualmente: o item mantém o nome acessível e o foco, sem rótulos
cortados. O drawer mobile sempre mostra o rótulo completo.

```tsx
<a href="/clientes">
	<span aria-hidden="true">Cl</span>
	<span className="ads-admin-shell-sidebar-label">Clientes</span>
</a>
```

Quando a viewport sai do layout móvel com o drawer aberto, o shell encerra o overlay,
move o foco para a navegação desktop e chama `onMobileOpenChange(false)`. No modo
controlado, a prop não é alterada pelo shell; um `true` que continue chegando após o
pedido de fechamento não reabre o drawer. Uma nova abertura exige que a aplicação
reconheça o fechamento (`false`) e depois solicite a abertura (`true`).

### Responsabilidades da aplicação consumidora

O shell não cuida de roteamento, autenticação, autorização, itens de navegação,
conteúdo do header nem persistência de preferências. Para persistir o estado
recolhido, controle `collapsed` e grave o valor em `onCollapsedChange`, por exemplo em
cookie (para renderizar no servidor sem troca visual) ou `localStorage`.

O `AdsNav` atual é horizontal. Por isso a sidebar permanece composicional e aceita
qualquer estrutura de navegação fornecida pela aplicação, como uma lista de links.

## Conta, notificações e organização no shell

Três composições de `@dvmarques/admin-ds-admin`, independentes entre si, completam o cabeçalho e a
sidebar do `AdsAdminShell`: `AdsAccountMenu`, `AdsNotificationCenter` e
`AdsOrganizationSwitcher`. Nenhuma implementa autenticação, sessão, autorização,
multitenancy, backend, persistência ou transporte de notificações: a aplicação fornece os dados
e executa as ações. Todas são Client Components, não exigem provider, roteador ou o próprio shell,
e o servidor renderiza apenas os gatilhos fechados. O CSS vem de `@dvmarques/admin-ds-admin/styles.css`.

```tsx
<AdsAdminShell.Header>
	{/* ... */}
	<AdsThemeControl onValueChange={onTheme} value={theme} />
	<AdsNotificationCenter notifications={items} unreadCount={total} onMarkRead={markRead} />
	<AdsAccountMenu groups={groups} user={user} />
</AdsAdminShell.Header>
<AdsAdminShell.Sidebar>
	<AdsOrganizationSwitcher organizations={orgs} value={orgId} onValueChange={switchOrg} />
	<AdsAdminShell.Navigation>{/* ... */}</AdsAdminShell.Navigation>
</AdsAdminShell.Sidebar>
```

### Menu de conta (`AdsAccountMenu`)

O gatilho é um botão com o `AdsAvatar` (foto quando carrega; iniciais quando ausente, quando a imagem
falha ou quando `initials` é informado; sem `initials`, derivam de `name`). O painel é um diálogo não
modal, não um `role="menu"`: mistura identidade (avatar, nome e e-mail, com truncamento) e ações
(`groups`, com ícone opcional, `href` ou `onSelect`, `disabled`, `tone="danger"`).

- O foco vai para a primeira ação ao abrir; setas, Home e End movem entre as ações habilitadas; Escape,
  clique externo e Tab além das extremidades fecham o painel e devolvem o foco ao botão.
- `switchAccount` é opcional e aparece como grupo próprio "Trocar conta". É troca de identidade
  (autenticação), não de organização: não a use para o seletor de organização.
- `onSelect` pode retornar uma `Promise`: a ação fica `aria-busy`, as demais ficam inoperantes (sem Sair
  duplicado) e o painel só fecha ao concluir; a rejeição mostra um alerta e reabilita a ação.
- Aceita `open`/`onOpenChange` (controlado) ou `defaultOpen`, `labels` e `placement`.
- O avatar do gatilho e da identidade tem fundo (padrão: tom `primary`). Escolha um tom do tema com
  `user.avatarTone` (`neutral`, `primary`, `success`, `warning`, `danger`) ou qualquer cor CSS com
  `user.avatarBackgroundColor` e `user.avatarForegroundColor` (cuide do contraste). `AdsAvatar` aceita
  as mesmas opções (`tone`, `backgroundColor`, `foregroundColor`); o padrão segue neutro.
- Para fotos, `AdsAvatar` aceita `photoBorder="control"` (token `--ads-color-border-control`) ou
  `photoBorder="none"`. Omitir preserva a aparência anterior. As iniciais não são afetadas.
  Use `user.avatarPhotoBorder` para os dois avatares do menu, sem alterar suas dimensões.
  Fora do menu, `size="profile"` usa `--ads-dimension-avatar-profile` (12rem), com proporção quadrada.
  É um tamanho fechado: utilities de largura em `className` (como `w-20`) não sobrescrevem a largura
  nominal. O componente reduz sua largura quando o contêiner é menor, mantendo a proporção.
- `AdsAvatar` continua utilizável sozinho; passou a tentar de novo a imagem quando `src` muda após uma
  falha e aceita `src={undefined}` explícito.

### Central de notificações (`AdsNotificationCenter`)

Sino com contador e painel lateral direito modal (sobre `AdsDrawer`: isolamento do fundo, Escape,
foco e retorno ao sino). Dados, contagem e leitura são controlados:

| Prop                                            | Papel                                                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `notifications`                                 | Itens carregados (`id`, `title`, `description`, `timestamp` ou `timeLabel`, `icon`/`avatar`, `read`, `href`). |
| `unreadCount`                                   | Total de não lidas da aplicação; não presume igualdade com os itens carregados.                               |
| `onMarkRead`, `onMarkAllRead`                   | Pedem a leitura; o item só vira lido quando `read` muda nos dados. Podem retornar `Promise`.                  |
| `onItemSelect`, `markReadOnSelect`              | Ativar um item chama `onItemSelect` e, por padrão, `onMarkRead` para itens não lidos.                         |
| `status`, `onRetry`                             | `ready`, `loading` ou `error` com "Tentar novamente".                                                         |
| `hasMore`, `onLoadMore`, `loadingMore`          | "Carregar mais" opcional; sem busca nem paginação de backend.                                                 |
| `filter`/`defaultFilter`/`onFilterChange`       | Filtros "Todas" e "Não lidas".                                                                                |
| `historyHref`, `labels`, `locale`, `formatTime` | Rodapé opcional, textos e datas do consumidor.                                                                |

Política de leitura: **abrir o painel nunca marca nada como lido.** Cada item separa navegação e
leitura: o link ou botão do item e o botão "Marcar como lida" são irmãos (nunca um botão dentro de
link). Ativar um item não lido marca-o como lido por padrão; use `markReadOnSelect={false}` para deixar
a leitura apenas ao botão. O badge fica oculto em zero e mostra `99+` acima de 99, enquanto o nome
acessível do sino mantém a contagem exata. Não há região viva: atualizações de lista e contagem não são
anunciadas. Itens não lidos têm marca visual e texto "Não lida"; os lidos ficam atenuados. A lista rola
internamente (cabeçalho e ações fixos) e o painel ocupa a largura disponível em telas estreitas. As
datas só são formatadas dentro do painel, no cliente; sem `formatTime`, usa-se `Intl.DateTimeFormat`
com `locale`.

### Seletor de organização (`AdsOrganizationSwitcher`)

Opcional e independente: coloque-o como primeiro filho de `AdsAdminShell.Sidebar`. O `AdsAdminShell`
não o exige nem cria organização fictícia; sem ele, a navegação ocupa o topo, sem bloco, altura
reservada ou separador residual. O gatilho mostra logo ou iniciais, nome, descrição opcional e seta; o
painel lista as organizações com a atual marcada (`aria-selected`, marca visual e texto), busca a partir
de 7 opções (`searchable`), estado sem resultados e `manage` ("Gerenciar organizações") opcional. Desde
a #239 o painel é o do `AdsCombobox` com `presentation="popover"` (veja
[AdsCombobox apresentação popover](#adscombobox-apresentação-popover-239)): a API pública, as classes
`ads-organization-switcher-*` e o visual são os mesmos; só a semântica interna do painel muda, de uma
lista de botões (`aria-current`) para `listbox`/`option` (`aria-selected`).

**Possível quebra para testes de consumidores** (não para o código de produção): consultas como
`getByRole('button', { name: 'Globex' })`, `[aria-current="true"]`, `getByRole('listitem')`,
`aria-busy` na opção ou `getByRole('alert')` para o erro de carregamento da lista deixam de
funcionar. Migração: use `getByRole('option', { name })` e `aria-selected="true"` (a opção atual
continua com o texto "(organização atual)"), `getByRole('option')` em vez de `listitem`, a região
`getByRole('status')` para "Trocando de organização", carregamento e erro da lista (antes `alert`
no erro; a falha da troca continua `role="alert"`) e o `searchbox` de antes, que não mudou.

- A aplicação controla `value` e `onValueChange`. Com uma `Promise`, a opção fica pendente e o gatilho
  continua mostrando a organização anterior até `value` mudar; a rejeição mantém o painel aberto com um
  alerta. Permissões e a mudança efetiva de contexto ficam com a aplicação.
- Cobre zero (gatilho desabilitado), uma e muitas organizações, nomes longos, logo indisponível,
  opções desabilitadas, `status` `loading` e `error` com `onRetry`.
- Na sidebar desktop recolhida o gatilho fica compacto (logo ou iniciais, com tooltip e nome acessível)
  e a seleção continua utilizável sem expandir a sidebar; `collapsed` força esse modo fora do shell. No
  drawer móvel, o painel é uma camada acima do modal: Escape fecha só o painel.

### Acessibilidade e validação

Gatilhos são botões únicos com nome acessível, `aria-haspopup="dialog"` e `aria-expanded`. O painel
da conta reutiliza `AdsPopover` e o da organização, o `AdsCombobox` popover (ambos diálogos não modais) e o das notificações,
`AdsDrawer` (modal). Os testes cobrem teclado, foco e retorno, `Promise` pendente ou rejeitada, axe,
SSR e hidratação; os E2E cobrem os três fluxos no demo, claro e escuro, 320 px, sidebar recolhida,
menu móvel e overlays aninhados. O demo (`/catalogo/account-menu`, `/catalogo/notification-center` e
`/catalogo/organization-switcher`) compara a sidebar com e sem o seletor.

## AdsCombobox apresentação popover (#239)

`AdsCombobox` tem duas apresentações. `presentation="input"` (padrão) é o campo editável de sempre, com
`role="combobox"`, e **não mudou**, nem `AdsAutocomplete`. `presentation="popover"` é um botão que abre
um painel com pesquisa separada, uma lista de seleção única e um rodapé opcional. É genérica: não
conhece organizações, rotas nem regras de negócio.

```tsx
<AdsCombobox
	presentation="popover"
	options={options}
	value={owner}
	onValueChange={setOwner}
	panelLabel="Escolher responsável"
	searchLabel="Pesquisar responsável"
	renderTrigger={({ selectedOption, triggerProps }) => (
		<button {...triggerProps}>{selectedOption?.label ?? 'Sem responsável'}</button>
	)}
	footer={<a href="/equipe">Gerenciar equipe</a>}
/>
```

- **Props exclusivas do popover:** `renderTrigger`, `footer`, `triggerRef`, `searchInputRef`,
  `searchable` (padrão `true`), `filterOption(option, query)`, `closeOnSelect` (padrão `true`),
  `panelLabel`, `searchLabel`, `searchPlaceholder`, `listLabel`, `retryLabel`, `statusMessage`,
  `panelClassName`, `placement` e `align`. Reutiliza `options`, `value`/`defaultValue`,
  `onValueChange(value, option)`, `selectedOption`, `open`/`defaultOpen`/`onOpenChange`, `renderOption`,
  `showOptionVisuals`, `filterOptions`, `loading`, `error`, `onRetry`, `emptyText`, `loadingText`,
  `disabled`, `readOnly`, `name`, `form` e `required`. O tipo é discriminado por `presentation`
  (`AdsComboboxPopoverProps`); `AdsComboboxProps` continua descrevendo só o modo input.
- **Valor e consulta são independentes:** `inputValue`/`defaultInputValue`/`onInputValueChange(query,
reason)` são a **consulta** (`reason`: `input`, `select` ou `close`). Digitar nunca limpa nem
  substitui a seleção confirmada; a consulta é zerada ao fechar. Escolher a opção já confirmada não
  emite `onValueChange`.
- **`renderTrigger` e um único dono do toggle:** devolva **um** `<button>` e espalhe `triggerProps`
  nele (`aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `type="button"`, `disabled`,
  `ref` e `onClick`). Não ligue outro `onClick` que alterne a abertura; para compor o seu, chame o
  de `triggerProps` dentro dele. Pode ser envolvido, por exemplo, por `AdsTooltip`.
- **Semântica ARIA:** o gatilho **não** é `role="combobox"`. O painel é um `dialog` não modal
  rotulado (`panelLabel`); o campo de pesquisa é um `searchbox` com `aria-controls` e
  `aria-activedescendant` para a `listbox`, que contém apenas `option`s (`aria-selected` marca o valor
  **confirmado**, nunca o destaque). `renderOption` não deve criar botões ou links dentro da opção:
  ações vão no `footer`, fora da lista.
- **Teclado e foco:** o foco inicial vai ao campo de pesquisa (ou à lista, com `searchable={false}`).
  Setas movem o destaque ignorando opções desabilitadas, Enter confirma, Home/End só atuam na lista
  sem pesquisa, Escape fecha **somente** o painel (camada superior) e devolve o foco ao gatilho, e um
  clique externo fecha sem roubar o foco do controle clicado. Tab percorre pesquisa e rodapé; ao passar
  da última extremidade (ou Shift+Tab na primeira) o painel fecha e o fluxo da página continua a partir
  do gatilho, sem prender o foco.
- **Seleção controlada de forma assíncrona:** com `closeOnSelect={false}` e `value` controlado, pedir
  outra opção só emite `onValueChange`; painel e seleção visual seguem as props até o consumidor
  confirmar (sem atualização otimista). `statusMessage` anuncia a operação pendente. É assim que
  `AdsOrganizationSwitcher` aguarda a `Promise`; a primitiva não interpreta `Promise`.
- **Formulários:** com `name`, só o valor confirmado é enviado (nunca o rótulo nem a consulta), inclusive
  em formulários externos (`form`). Com `required`, a ausência de seleção é detectada pela validação
  nativa (`checkValidity`, `reportValidity`, envio); o foco vai ao gatilho, que recebe
  `aria-invalid`, e o texto "Selecione uma opção" é anunciado. O controle validável é um `input`
  oculto, sem tab stop e fora da árvore de acessibilidade. `reset` restaura o `defaultValue`
  (não controlado), e `disabled` o exclui do envio.
- **Overlays:** o painel usa `OverlayPortal`, posicionamento ancorado e as pilhas de Escape e de
  clique externo da biblioteca; dentro de `AdsDialog` ou do drawer móvel ele fica acima do modal e
  Escape fecha só o painel. Para Next.js, mantenha o uso em Client Components; o servidor renderiza
  apenas o gatilho fechado, com ids estáveis. O painel é `fixed` no portal e acompanha rolagem e
  redimensionamento.
- **Orientações ao consumidor:** nomeie o gatilho com `AdsField`/`<label for>` ou `aria-labelledby`
  (sem `panelLabel`, o diálogo herda o nome do gatilho); em `renderTrigger`, `required` não é
  propagado ao botão: descreva a obrigatoriedade com `aria-describedby`; o painel limita a altura
  com `100vh`, então use `max-height` com `dvh` em `panelClassName` se precisar acompanhar a barra de
  endereço móvel; `statusMessage` substitui o texto do estado na região viva. O destaque do teclado
  usa contorno próprio (`data-active`) e, em cores forçadas, a opção selecionada tem barra lateral.
- **Estilo:** o painel, as opções e o rodapé têm classes públicas `ads-combobox__panel`,
  `ads-combobox__option--popover`, `ads-combobox__list-popover`, `ads-combobox__state`,
  `ads-combobox__retry` e `ads-combobox__footer`, estilizadas com tokens `--ads-*`; use
  `panelClassName` para estreitá-las, sem exigir Tailwind no consumidor.

Migração interna: `AdsOrganizationSwitcher` deixou de usar `AdsPopover`, `AdsInput` e a navegação
própria; consumidores do seletor não precisam migrar. Outros popovers com busca podem adotar
`presentation="popover"` por conta própria; nenhum foi migrado por oportunidade.

## Padrões de dashboard

`@dvmarques/admin-ds-admin` também exporta `AdsMetricCard`, `AdsDashboardGrid` e
`AdsDashboardPanel`, com os mesmos estilos de `@dvmarques/admin-ds-admin/styles.css` (sem
Tailwind no consumidor). Eles não buscam dados nem conhecem rotas: a aplicação
decide quando exibir cada estado.

```tsx
<AdsDashboardGrid>
	<AdsMetricCard title="Receita" value="R$ 48.200" change="+12,4%" trend="up" />
	<AdsDashboardPanel title="Pedidos recentes" span={3} loading={isLoading} error={error}>
		{conteudo}
	</AdsDashboardPanel>
</AdsDashboardGrid>
```

- `trend` (`up`, `down`, `neutral`) define o ícone e o texto acessível; `sentiment`
  (`positive`, `negative`, `neutral`) define a cor, pois uma alta pode ser ruim.
- Sem a prop `columns`, o grid usa 1, 2 e 4 colunas (a partir de 40rem e 64rem)
  conforme a largura disponível do próprio grid, via container query, e não a
  viewport: ao lado da sidebar ele usa menos colunas. Use `columns={3}` para três
  métricas (uma coluna no estreito, duas em 40rem e três em 48rem); os valores
  aceitos são 1, 2, 3 e 4. Nunca reordena painéis; `span` (1 a 4) é limitado
  pelas colunas disponíveis.
- Por ser um container de `inline-size`, o grid não tira a largura do conteúdo:
  o layout precisa defini-la. A largura natural dele é zero, então ele colapsa
  como item de flex em linha sem `flex: 1` (ou `width`), em `inline-block`, em
  `float` ou em elemento `absolute` sem largura. Em bloco comum ou como item de
  grid, ocupa a largura disponível.
- `AdsDashboardPanel` prioriza `loading`, `error`, `empty` e conteúdo. Gráficos
  completos não fazem parte do pacote; só o `AdsSparkline` (abaixo).
- `error` e `empty` são nós nos dois componentes e aceitam elementos de bloco,
  como uma lista. No painel, passe um `AdsEmptyState` em `empty`
  (`empty={<AdsEmptyState title="Sem pedidos" />}`); no card, um texto curto.

### Sparkline

`AdsSparkline` (`@dvmarques/admin-ds-components`) desenha a evolução de uma série em SVG, sem
eixos, sem animação e sem dependência de runtime. Funciona em Server Components.

```tsx
<AdsSparkline label="Receita diária" values={[10, 8, 12, 15, null, 18]} />

<AdsMetricCard
	title="Cancelamentos"
	value="38"
	change="-8%"
	trend="down"
	sentiment="positive"
	sparkline={{ label: 'Cancelamentos, últimos 12 meses', values: serie }}
/>
```

- `values` aceita `null`, `undefined` e `NaN`: são ignorados e a linha liga os pontos
  válidos, mantendo o espaçamento pelo índice. Sem pontos válidos, nada é renderizado
  (no card, o sparkline é omitido). Um ponto vira um marcador; série constante, uma
  linha reta. `min` e `max` fixam a escala.
- O nome acessível (`role="img"`) é gerado: quantidade de pontos, primeiro e último
  valor, mínimo e máximo, formatados em pt-BR. Ajuste com `label`, `labels` (rótulo
  por ponto), `formatValue` ou substitua tudo com `summary`.
- `tone` (`default`, `positive`, `negative`) usa `--ads-color-chart1`, `-success` e
  `-danger`; no card, o tom vem do `sentiment`. A cor nunca é a única informação, e em
  `forced-colors` o traço usa `CanvasText`.
- A largura é a do contêiner e a altura padrão é `2rem` (`className` sobrescreve).

## Aplicação de referência (`admin-demo`)

O `apps/admin-demo` consome os pacotes como uma aplicação externa e serve de
referência para integrar o shell, a navegação, formulários e dados em um Next.js
App Router. Os exemplos abaixo vêm do código do demo.

### Layout compartilhado entre rotas

Monte o `AdsAdminShell` uma única vez em um `layout.tsx` de um grupo de rotas.
O estado do shell (sidebar recolhida, navegação móvel) sobrevive à navegação no
cliente porque o layout não é remontado entre rotas do mesmo grupo:

```tsx
// app/(admin)/layout.tsx
export default async function AdminLayout({ children }: { children: ReactNode }) {
	return (
		<AdsAdminShell>
			<RouteChangeHandler />
			<AdsAdminShell.Header>{/* gatilhos, título e tema */}</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar label="Navegação do demo" mobileTitle="Navegação do demo">
					<DemoNavigation />
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>{children}</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}
```

### Navegação com `next/link`

Os links ficam como filhos da sidebar, em um Client Component da aplicação, que
usa `usePathname` para marcar a página atual. A biblioteca não conhece o roteador:

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function DemoNavigation() {
	const pathname = usePathname();

	return (
		<ul className="demo-shell-nav-list">
			{items.map((item) => (
				<li key={item.href}>
					<Link
						aria-current={pathname === item.href ? 'page' : undefined}
						className="demo-shell-nav-link"
						href={item.href}
					>
						{item.label}
					</Link>
				</li>
			))}
		</ul>
	);
}
```

Como o estado do shell sobrevive à navegação, o drawer móvel não fecha sozinho ao
trocar de rota. Renderize um componente sempre montado, dentro de `AdsAdminShell`
e fora de `Sidebar`, que o feche quando o `pathname` muda. Ele **não** pode viver
na sidebar: no celular o `AdsDrawer` só monta os filhos com o drawer aberto, e um
efeito que fecha o drawer na montagem o fecharia ao abri-lo.

```tsx
'use client';

import { useAdsAdminShell } from '@dvmarques/admin-ds-admin';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

export function RouteChangeHandler() {
	const pathname = usePathname();
	const { setMobileOpen } = useAdsAdminShell();
	const previousPathname = useRef(pathname);

	useEffect(() => {
		if (previousPathname.current === pathname) return;
		previousPathname.current = pathname;
		setMobileOpen(false);
	}, [pathname, setMobileOpen]);

	return null;
}
```

### Paginação por links (`renderPageLink`)

`AdsPagination` não conhece URL nem roteador. Forneça o link de cada página com
`renderPageLink` e `next/link`, em um Client Component fino (a função é passada
ao componente). Cada página é um link real, sem botão aninhado:

```tsx
'use client';

export function CustomersPagination({ page, pageCount }: CustomersPaginationProps) {
	return (
		<AdsPagination
			page={page}
			pageCount={pageCount}
			renderPageLink={(target, props) => <Link href={`/clientes?pagina=${target}`} {...props} />}
		/>
	);
}
```

Use `onPageChange` apenas quando a mudança de página não for uma navegação (por
exemplo, estado local).

### Links do consumidor em `AdsNav`, `AdsBreadcrumb` e `AdsPagination`

Para usar `next/link` (ou outro link) sem conteúdo interativo aninhado, use
`renderLink` nos itens de `AdsNav` e `AdsBreadcrumb`, e `renderPageLink` em
`AdsPagination`. Espalhe as props recebidas no link: elas trazem `className`,
`aria-current` e o conteúdo.

```tsx
<AdsNav items={[{ label: 'Clientes', renderLink: (props) => <Link href="/clientes" {...props} /> }]} />

<AdsPagination
	page={page}
	pageCount={pageCount}
	renderPageLink={(target, props) => <Link href={`/clientes?pagina=${target}`} {...props} />}
/>
```

A biblioteca não acessa o roteador. `renderPage` (que recebe um botão pronto)
continua funcionando, mas está obsoleto: envolver o botão em um link gera
conteúdo interativo aninhado.

### Tabs, Breadcrumb e Accordion

`AdsTabs` e `AdsAccordion` usam estado e declaram `"use client"`: podem ser
importados por uma página Server Component, mas qualquer função passada a eles
(`onValueChange`, por exemplo) precisa vir de um Client Component. Em uma página
Server Component, componha as partes pelas exportações nomeadas (`AdsTabsList`,
`AdsTabsTrigger`, `AdsTabsPanel`, `AdsAccordionItem`, `AdsAccordionHeader`,
`AdsAccordionTrigger` e `AdsAccordionPanel`): a notação `AdsTabs.List` e
`AdsAccordion.Item` só funciona dentro de Client Components.
`AdsBreadcrumb` e `AdsNav` continuam sem `"use client"`, então uma página Server
Component pode passar `renderLink` com `next/link` diretamente. Só o botão de
expandir do breadcrumb é uma ilha cliente.

**`AdsTabs`**

| Prop             | Valores                     | Padrão       | Efeito                                                                                          |
| ---------------- | --------------------------- | ------------ | ----------------------------------------------------------------------------------------------- |
| `activationMode` | `manual`, `automatic`       | `manual`     | `manual` ativa com Enter ou Space; `automatic` ativa ao mover o foco                            |
| `orientation`    | `horizontal`, `vertical`    | `horizontal` | `vertical` usa ↑ e ↓ (Home e End valem nas duas) e um indicador lateral; empilha abaixo de `sm` |
| `keepMounted`    | `boolean` (raiz ou `Panel`) | `false`      | mantém painéis inativos no documento, com `hidden`, preservando o estado interno do conteúdo    |

Por padrão o painel inativo é desmontado. Os ids derivados de `value` são
válidos para qualquer texto e nunca colidem, e a lista sempre tem uma tab
tabulável, inclusive quando a ativa está desabilitada.

**`AdsBreadcrumb`**

```tsx
<AdsBreadcrumb
	items={items}
	maxItems={4}
	itemsBeforeCollapse={1}
	itemsAfterCollapse={2}
	separator="›"
	aria-label="Trilha de navegação"
	expandLabel="Mostrar caminho completo"
/>
```

Com mais itens que `maxItems`, os do meio ficam atrás de um botão que expande a
trilha no lugar e leva o foco ao primeiro item revelado. O item atual nunca é
escondido. Sem `maxItems`, a trilha aparece por inteiro. `separator` aceita
qualquer nó e é ignorado por leitores de tela.

**`AdsAccordion`**

```tsx
<AdsAccordion type="single" collapsible defaultValue="account">
	<AdsAccordion.Item value="account">
		<AdsAccordion.Header level={3}>
			<AdsAccordion.Trigger>Conta</AdsAccordion.Trigger>
		</AdsAccordion.Header>
		<AdsAccordion.Panel>Conteúdo</AdsAccordion.Panel>
	</AdsAccordion.Item>
</AdsAccordion>
```

- `type="single"` abre um item por vez (`value` e `defaultValue` são texto;
  `collapsible` permite fechar o aberto e `onValueChange` recebe `''`);
  `type="multiple"` abre vários (`value` e `defaultValue` são listas).
- `AdsAccordion.Header` é um heading real: ajuste `level` (2 a 6, padrão 3) à
  hierarquia da página.
- `Item` aceita `disabled`: o item não alterna e é pulado pelas setas. Todos os
  gatilhos habilitados continuam na ordem de tabulação; ↑, ↓, Home e End movem o
  foco entre eles (com volta ao início e ao fim, como nas tabs).
- Por padrão o painel fechado fica no documento com `hidden`, e o estado dos
  campos é preservado. `unmountOnCollapse` remove o conteúdo; defina na raiz e
  sobrescreva por item. Não aplique classes de `display` ao `Panel`, que
  anulariam o `hidden`.
- O painel é uma região nomeada pelo gatilho. Com muitos itens (mais de seis), o
  WAI-ARIA recomenda evitar o papel para não poluir os pontos de referência:
  sobrescreva com `role` no `Panel`.

**Textos e idiomas**

Os textos embutidos têm padrão em inglês (`Breadcrumb` e `Show full path` no
breadcrumb) e sempre podem ser sobrescritos por prop. A biblioteca não traduz
nem depende de uma biblioteca de i18n: passe os textos da sua aplicação.

```tsx
<AdsBreadcrumb
	aria-label={t('breadcrumb')}
	expandLabel={t('showFullPath')}
	items={items}
	maxItems={4}
/>
```

A ordem de resolução é a prop explícita e depois o padrão em inglês. Um provider
de idioma e o suporte a RTL são evoluções futuras.

### Filtros e tabela inteligente (`/clientes`)

`/clientes` combina `AdsFilterBar` e `AdsSmartTable` (`apps/admin-demo`), usando
só caminhos públicos. O estado vive na URL e é tratado no servidor:

| Parâmetro   | Valor                                                                           |
| ----------- | ------------------------------------------------------------------------------- |
| `q`         | texto, no nome ou no e-mail                                                     |
| `status`    | `Ativo`, `Pendente` ou `Inativo`                                                |
| `plano`     | lista separada por vírgula (`Essencial,Empresarial`)                            |
| `de`, `ate` | datas ISO `AAAA-MM-DD` de "cliente desde" (inclusivas)                          |
| `ordem`     | `coluna:direção` (`name`, `status`, `plan`, `orders`, `since`; `asc` ou `desc`) |
| `pagina`    | número da página                                                                |

A página (Server Component) lê `searchParams` com `parseCustomersQuery`, aplica
`applyCustomersQuery` (funções puras: mesma URL, mesmo HTML) e repassa linhas,
filtros e ordenação. Valores inválidos são ignorados e a página é normalizada.
O Client Component `customers-listing.tsx` mantém os filtros em estado local (com
debounce no texto, como na seção "Barra de filtros"), grava filtros e ordenação
com `router.replace` sem rolar a página e volta para a página 1 a cada mudança.
Os links da paginação usam `renderPageLink`, pela prop `pagination` do
`AdsSmartTable`, e preservam filtros e ordenação. Seleção de linhas e colunas
ocultas são locais e não vão para a URL.

### Visão geral (`/`)

Os indicadores usam `AdsMetricCard` (variação com ícone e texto) e o progresso e a
atividade recente ficam em painéis de `AdsDashboardGrid` e `AdsDashboardPanel`.

### Parâmetros de URL do demo

`?pagina=N` e `?estado=vazio|carregando|erro` em `/clientes` são **recursos do
demo**, não API do design system. Servem para que os testes e os snapshots
alcancem cada estado sem depender de temporizadores. Um `?pagina` ausente, não
numérico ou menor que 1 vale 1; valores acima do total valem a última página; um
`?estado` desconhecido exibe os dados normais.

### Sobrescrita de tokens

Sobrescreva variáveis `--ads-*` no CSS da aplicação, **depois** de importar
`@dvmarques/admin-ds-tokens/styles.css`, com seletores `[data-theme='light']` e
`[data-theme='dark']` (sem `:root`), e sem recompilar os componentes:

```css
[data-theme='light'] {
	--ads-color-primary: #0369a1;
}

[data-theme='dark'] {
	--ads-color-primary: #38bdf8;
}
```

Os seletores precisam ter a mesma forma dos gerados pelo pacote de tokens
(`:root, [data-theme="light"]` e `[data-theme="dark"]`) e vir depois deles: com
essa especificidade, vale a ordem de carga. O seletor sem `:root` é necessário
porque os overlays (dialog, drawer e toast) são renderizados em um `div` com
`data-theme` próprio, fora do `<html>`. Uma sobrescrita em `:root[data-theme=…]`
não os alcança. O demo não traz essa sobrescrita de forma permanente: ela é
injetada apenas no teste `e2e/admin-demo-all-routes.spec.ts`, com `--ads-color-text`.

## Botões ao lado de campos

`AdsButton` e os campos de texto (`AdsInput`, `AdsSelect`) de mesmo `size` não têm
a mesma altura: o botão usa `--ads-dimension-control-*` e o campo usa
`--ads-dimension-field-*`. A diferença vem desses tokens distintos (os botões
compartilham a altura de controle com outros componentes) e aparece quando os dois
ficam na mesma linha.

| `size` | `AdsButton` | `AdsInput` e `AdsSelect` |
| ------ | ----------- | ------------------------ |
| `sm`   | 32px        | 30px                     |
| `md`   | 36px        | 32px                     |
| `lg`   | 40px        | 36px                     |

Em uma linha com `align-items: center`, o campo desce 1px em `sm` e 2px em `md` e
`lg` em relação ao botão. Para alinhar, escolha um dos dois caminhos:

- **Mesma altura.** Use `align-items: stretch`, que é o padrão de `display: flex`:
  o campo cresce até a altura do botão (32, 36 ou 40px).
- **Mesmo topo.** Use `align-items: flex-start` e aceite a diferença de 2 a 4px.

O `AdsDatePicker` faz o inverso: o gatilho do calendário anula a própria altura
mínima e acompanha a altura do campo.

```css
.minha-busca {
	display: flex;
	gap: 0.5rem;
	align-items: stretch;
}
```

O CSS distribuído contém apenas as utilidades que a própria biblioteca usa, então
escreva o layout da linha no CSS da aplicação em vez de depender de classes
utilitárias da biblioteca.

Um `AdsButton` pode ser o conteúdo de `startContent` ou `endContent` de
`AdsInputGroup`. O adendo perde a moldura (borda, fundo e padding), o botão fica rente
ao campo, com a quina externa arredondada, e o grupo mantém a altura do campo (30, 32 ou
36px). O `size` do botão só define o padding horizontal e a fonte: a altura é sempre a
do campo, então não é preciso combinar `size` do botão e do campo.

```tsx
<AdsInputGroup endContent={<AdsButton type="submit">Buscar</AdsButton>}>
	<AdsInput aria-label="Busca" placeholder="Nome ou e-mail" />
</AdsInputGroup>
```

Vários botões no mesmo adendo ficam contíguos: só a quina externa do conjunto é
arredondada e cada junção sobrepõe 1px, para as bordas não somarem 2px.

```tsx
<AdsInputGroup
	endContent={
		<>
			<AdsButton type="button" variant="secondary">
				Limpar
			</AdsButton>
			<AdsButton type="submit">Buscar</AdsButton>
		</>
	}
>
	<AdsInput aria-label="Busca" />
</AdsInputGroup>
```

O adendo deve conter só botões como filhos diretos. Texto e botão no mesmo adendo não são
suportados: o adendo perde a moldura e o texto fica sem fundo nem padding; para texto e
botão lado a lado, use um adendo de texto em `startContent` e o botão em `endContent`. Um
botão dentro de outro elemento no adendo mantém a moldura e a altura do botão, e o campo
cresce para 34, 38 ou 42px.

## Campo de senha (`AdsPasswordInput`)

`AdsPasswordInput` (em `@dvmarques/admin-ds-components`) é um `AdsInput` mascarado com um botão de
visibilidade. Funciona dentro de `AdsField`, controlado (`value`) ou não (`defaultValue`), e
aceita as props nativas de `input`, exceto `type`.

```tsx
<AdsField label="Senha" description="Use ao menos 8 caracteres.">
	<AdsPasswordInput
		autoComplete="new-password"
		showStrength
		rules={[{ id: 'length', label: 'Ao menos 8 caracteres', test: (value) => value.length >= 8 }]}
	/>
</AdsField>
```

- O botão exibe `Mostrar`/`Ocultar` (`showPasswordText`, `hidePasswordText`) e tem o nome
  `Mostrar senha`/`Ocultar senha` (`showPasswordLabel`, `hidePasswordLabel`, que devem começar
  pelo texto visível). Com o teclado o foco permanece no botão; com o ponteiro volta ao campo.
  `ref` e `className` vão para o `<input>`, preserva valor, foco e seleção, nunca envia o formulário e some com
  `showVisibilityToggle={false}`. Desabilitar o campo desabilita também o botão.
- `showStrength` mostra uma pontuação **apenas orientativa** (comprimento, maiúscula, número
  e símbolo; `Forte` exige 12 caracteres e três critérios), em texto e associada ao campo por `aria-describedby`; use `strengthLabels` e
  `strengthPrefix` para traduzir. Não substitui a validação do servidor.
- `rules` mostra uma lista de regras avaliadas no navegador a cada renderização: cada `test` deve
  ser puro, síncrono e não lançar erro (se lançar, a regra fica `Pendente`); cada item informa `Atendida` ou
  `Pendente` em texto (`ruleStatusLabels`), sem depender de cor ou de ícone.
- A biblioteca não armazena nem transmite a senha e não implementa autenticação.

## Campo com máscara (`AdsMaskedInput`)

`AdsMaskedInput` formata o texto durante a digitação, a colagem e a remoção, preservando caret,
seleção e composição IME. Ele é **opt-in**: fica no subpath `@dvmarques/admin-ds-components/masked-input` e usa
o peer opcional `react-imask` (`^7.6.1`). O entrypoint `@dvmarques/admin-ds-components` não o reexporta nem o
carrega, então quem não importa o subpath não instala nem empacota nada de máscara.

```bash
npm install react-imask
```

```tsx
import { AdsField } from '@dvmarques/admin-ds-components';
import { AdsMaskedInput } from '@dvmarques/admin-ds-components/masked-input';

<AdsField label="Código" description="Seis dígitos.">
	<AdsMaskedInput
		inputMode="numeric"
		mask="000-000"
		name="codigo"
		onValueChange={({ maskedValue, unmaskedValue, complete }) => {
			/* ... */
		}}
	/>
</AdsField>;
```

É um Client Component (`"use client"`): use-o dentro de um componente de cliente quando precisar
passar funções (`onValueChange`, `dispatch`, `validate`). Sem acesso a `window`/`document` na
renderização, o servidor entrega o `defaultValue`/`value` como texto e a hidratação o formata sem
divergência, inclusive em StrictMode.

### Valores e eventos

`value` e `defaultValue` representam sempre o **texto formatado exibido**. `onValueChange` informa:

| Campo           | Tipo      | Conteúdo                                                                                                  |
| --------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| `maskedValue`   | `string`  | Texto exibido, com os literais da máscara.                                                                |
| `unmaskedValue` | `string`  | Texto sem os literais; sempre string e preserva zeros à esquerda. Em máscaras de data inclui separadores. |
| `typedValue`    | `unknown` | `number` em máscaras `Number`, `Date` em máscaras `Date`; nos demais casos, o texto bruto.                |
| `complete`      | `boolean` | Todas as posições obrigatórias preenchidas; sempre `true` sem máscara.                                    |

- `onValueChange` é adaptado do `onAccept` do motor de máscara e é chamado **uma vez por alteração
  aceita da pessoa usuária**, inclusive quando a máscara ainda está incompleta. Teclas rejeitadas
  (texto visível inalterado) não notificam. Ele **não** é chamado na montagem, na hidratação nem
  quando `value` muda por fora.
- `onChange` continua sendo o evento nativo do input. A documentação do motor recomenda não usá-lo
  para acompanhar alterações mascaradas, e o DS **não sintetiza** `ChangeEvent`: não há garantia de
  um `onChange` por alteração aceita. Bibliotecas de formulário devem ser ligadas a `onValueChange`
  (por exemplo, `field.onChange(maskedValue)` e `field.onBlur` em `onBlur`).
- Controlado: o campo segue `value`. Se o consumidor não atualizar `value` após `onValueChange`, o
  texto volta ao valor controlado. Alterações externas de `value` (inclusive limpar) atualizam o
  texto sem notificação. Passe o **texto formatado** (`maskedValue`) de volta; um texto bruto é
  reformatado, mas o caret pode ser reposicionado.
- Não controlado: `defaultValue` é aplicado uma vez na montagem (formatado, sem notificação).
  Um `<form>` com `reset` restaura o `defaultValue`, formatado, e notifica `onValueChange` quando o
  texto mudou; em campos controlados o reset reaplica `value`, sem notificação.
- Mudar `mask` em tempo de execução reformata o texto atual e, se ele mudar, notifica
  `onValueChange`. Memoize `mask` quando ele contiver funções (`dispatch`, `validate`, `prepare`),
  para evitar reconfigurar o motor a cada renderização.
- `ref` e `inputRef` apontam, ambos, para o `HTMLInputElement`; não é a instância do componente do
  motor, que não é exposta.
- Sem `mask`, o campo é um input de texto comum e `onValueChange` vem do evento nativo.

### Formulários, validação e acessibilidade

- `name` envia o **texto formatado exibido**. O valor bruto só é enviado se a aplicação criar um
  campo próprio (por exemplo, um `<input type="hidden">` alimentado por `unmaskedValue`).
- `required` é a semântica HTML do input e **não** valida a máscara completa. Use `complete` (e a
  validação do formulário) para exigir todos os dígitos; a máscara não substitui validação de
  conteúdo nem regras de negócio.
- `disabled`, `readOnly`, `inputMode`, `autoComplete`, `placeholder` e demais atributos nativos de
  input passam direto. `AdsField` fornece rótulo, `aria-describedby` e `aria-invalid`;
  `validationState="error"` também marca o campo como inválido. Escolha `inputMode` e `type`
  adequados ao teclado móvel (`numeric`, `tel`, `decimal`).
- Estilo e tamanho (`sm`, `md`, `lg`) são idênticos aos de `AdsInput`, com o CSS compilado do DS e
  sem Tailwind no consumidor.
- Descreva o formato esperado: dê sempre ao `AdsField` uma `description` com ele (por exemplo,
  `Formato 000-000`). `placeholder` **não** substitui a descrição (some ao digitar e não é um rótulo),
  e o `placeholderChar` de máscaras não lazy (`lazy: false`) é lido por leitores de tela como texto
  do valor, então prefira o modo lazy (padrão) ou descreva o formato no campo de ajuda.
- Não use a máscara como único indicador de erro: um valor incompleto não anuncia nada sozinho. O
  `role="alert"` do `AdsField` só cobre o erro quando `error` é informado; derive `error` e
  `validationState="error"` de `complete` (e do servidor) e leve o foco ao campo inválido ao enviar.
- Resolução de módulos: o subpath usa o mapa `exports` do pacote, então o TypeScript do consumidor
  precisa de `moduleResolution` `Bundler`, `Node16` ou `NodeNext` (o `node10` não resolve
  `@dvmarques/admin-ds-components/masked-input`). O Next.js App Router já usa `Bundler`.

### Receita: CPF, CNPJ ou documento único

Exemplos com valores fictícios. A máscara **só formata**: ela **não valida o dígito verificador**
(regra de negócio, fora do componente). O `name` envia o texto formatado; para enviar só dígitos,
use `unmaskedValue`.

```tsx
<AdsField label="CPF" description="Formato 000.000.000-00">
	<AdsMaskedInput inputMode="numeric" mask="000.000.000-00" name="cpf" onValueChange={setCpf} />
</AdsField>

<AdsField label="CNPJ" description="Formato 00.000.000/0000-00">
	<AdsMaskedInput inputMode="numeric" mask="00.000.000/0000-00" onValueChange={setCnpj} />
</AdsField>

{/* CPF (11 dígitos) ou CNPJ (14): a máscara troca ao passar do 11º dígito. */}
<AdsField label="Documento" description="CPF 000.000.000-00 ou CNPJ 00.000.000/0000-00">
	<AdsMaskedInput
		inputMode="numeric"
		mask={['000.000.000-00', '00.000.000/0000-00']}
		onValueChange={({ unmaskedValue, complete }) => setDigits(complete ? unmaskedValue : '')}
	/>
</AdsField>
```

Valide o dígito verificador no formulário ou no servidor (por exemplo, quando `complete` for
`true`) e informe o resultado em `error` e `validationState`. Num campo único, 11 dígitos já são um
`complete` válido para o CPF; o CNPJ só fica completo com 14.

### Máscaras suportadas

`mask` aceita um padrão (`'000-000'`; `0` dígito, `a` letra, `*` qualquer), uma `RegExp`, `Number`,
`Date`, uma função de validação, uma **lista** de padrões (máscara dinâmica: usa o primeiro que
serve) ou um objeto `AdsMaskOptions` (`mask` mais `definitions`, `lazy`, `placeholderChar`, `eager`,
`overwrite`, `skipInvalid`, `prepare`, `prepareChar`, `validate`, `commit`, `dispatch` e as opções
de `Number` e `Date`). Esse subconjunto documentado é o contrato; instâncias do motor, `blocks` e
opções fora da lista não fazem parte da API pública. Os atributos HTML `min`, `max` e `pattern` não
chegam ao input, porque `min`/`max` pertencem às máscaras numéricas e de data. Máscaras `Date` com
`pattern` próprio exigem também `format` e `parse`.

### Migração de um campo mascarado existente

Para substituir um `IMaskMixin`/`IMaskInput` aplicado a um controle visual de terceiros:

| Antes (adaptador sobre controle de terceiros) | Depois (`AdsMaskedInput`)                                                               |
| --------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mask`, `definitions`, `lazy`, `overwrite`…   | `mask` (padrão ou `AdsMaskOptions`); `blocks` e instâncias do motor não têm equivalente |
| `onAccept(value, maskRef, event)`             | `onValueChange({ maskedValue, unmaskedValue, typedValue, complete })`                   |
| `onComplete(value)`                           | `complete` no `onValueChange`                                                           |
| `unmask` (`true`/`'typed'`)                   | Não exposto: `value` é sempre o texto formatado; leia `unmaskedValue` ou `typedValue`   |
| `value` (texto mascarado)                     | `value` (texto formatado), atualizado a partir de `onValueChange`                       |
| `inputRef`                                    | `inputRef` ou `ref`, ambos o `HTMLInputElement`                                         |
| `ref` (instância do componente do motor)      | Não existe equivalente; use `inputRef`                                                  |
| `onChange`                                    | Não é equivalente ao aceite da máscara; use `onValueChange`                             |
| Props visuais do controle de terceiros        | `size`, `validationState`, `className` e `AdsField` para rótulo, ajuda e erro           |

A troca no consumidor é uma mudança à parte, com seus testes: verifique `onChange`/`onAccept`,
`size`, a leitura de `value` e o CSS antes de substituir cada campo.

### Limitações conhecidas

- O DS não oferece máscaras de regras de negócio (documentos, códigos) nem validação semântica.
- A integração depende da versão `^7.6.1` do peer opcional; outras versões maiores exigem revisão.
- Composição IME: o motor ignora eventos intermediários e aplica a máscara ao confirmar a
  composição. Caracteres não aceitos pela máscara (por exemplo, dígitos de largura total em máscara
  de `0`) são descartados na confirmação.
- A instalação do peer traz dependências transitivas do motor (por exemplo `imask`,
  `@babel/runtime-corejs3` e `core-js-pure`, todas MIT); `core-js-pure` declara um script de
  instalação apenas informativo, que pode ser ignorado com `--ignore-scripts`.
- O custo adicional medido (cenário `masked-input-public`) está em `docs/scenario-budget.json` e é
  pago somente por quem importa o subpath.

## Overlays modais e o conteúdo de fundo

Com um `AdsDialog` ou `AdsDrawer` aberto (inclusive o diálogo de `AdsConfirmDialog` e o drawer de
navegação do `AdsAdminShell`), os filhos de `<body>` fora do modal recebem o atributo `inert`: o
fundo deixa de receber foco, cliques e leitura por tecnologia assistiva. Isso vale também para nós
criados ou substituídos em `<body>` enquanto o modal está aberto (navegação, portais de terceiros).
Ao fechar, o estado anterior é restaurado. Com modais aninhados só o mais recente é interativo.

- Popovers, tooltips e menus abertos a partir do modal continuam interativos, e `AdsToast` nunca fica
  inerte. Um popup aberto por código da página, antes ou durante o modal, fica inerte.
- Um `inert` que a aplicação já tinha é preservado. Se a aplicação acrescentar `inert` a uma região
  durante o modal, ele permanece depois do fechamento; se a aplicação o remover, a região é marcada
  de novo enquanto o modal estiver aberto.
- Ao fechar, o foco volta ao elemento que abriu o modal. Se ele saiu da página (por exemplo, o modal
  de origem fechou antes de um modal aninhado), volta ao elemento que abriu o modal ao redor.
- O atributo exige suporte do navegador (Chromium 102+, Firefox 112+, Safari 15.5+); sem ele o foco
  continua preso por teclado e `aria-modal` segue exposto, mas o fundo ainda é alcançável por clique.
- **Tab e Shift+Tab** circulam somente pelos controles elegíveis, os mesmos que podem receber o foco
  inicial: o ciclo ignora controles desabilitados (inclusive por `fieldset disabled`), `inert`,
  `hidden`, `display: none`, `visibility: hidden` (também herdados) e `tabindex` negativo. A lista é
  reavaliada a cada Tab, então um campo bloqueado ou ocultado com o modal aberto deixa de ser ponta
  do ciclo: se o controle focado ficou inelegível na ponta, o foco volta ao outro extremo em vez de
  escapar para o navegador. Sem nenhum controle elegível, o foco fica no próprio painel. Controles
  intermediários mantêm a navegação nativa e um popover aberto a partir do modal segue o fluxo dele.
  Conteúdo recolhido (`content-visibility: hidden`, como o de um `<details>` fechado) também fica
  fora, e o `summary` do `details` é uma parada de Tab (Enter expande e os controles internos entram no ciclo). Efeito colateral intencional no foco inicial: controles nativos (`button`, `input` etc.) com
  `tabindex` negativo, inclusive `-2` ou menor, deixam de receber o foco inicial; antes só o seletor
  genérico `[tabindex]` era filtrado. As pontas seguem a ordem real de tabulação do navegador (`tabindex`
  positivo em ordem crescente, depois os demais em ordem de documento) e cada grupo de rádio (mesmo
  `name` e formulário) é uma parada só: o marcado ou, sem marcado, o primeiro no Tab e o último no
  Shift+Tab. Um modal montado já aberto (`open` inicial verdadeiro), inclusive em StrictMode, recebe o
  foco inicial. Um `iframe` na ponta continua fora do alcance do ciclo (veja `docs/limitations.md`).
- A rolagem do fundo não é bloqueada.
- Nada muda na API: não há prop nova, e a marcação só acontece no cliente, depois da hidratação. O
  atributo `data-ads-overlay-layer` do root do portal é interno e não deve ser usado em seletores da
  aplicação.

## Seletor de data

O `AdsDatePicker` seleciona uma data ou um intervalo (`mode="range"`) por
digitação ou calendário. É um Client Component e funciona dentro de `AdsField`.
Os valores são strings ISO `AAAA-MM-DD` (intervalo: `{ start, end }`), sem fuso
horário, e `min`, `max` e `isDateDisabled` usam o mesmo formato.

```tsx
<AdsField label="Período">
	<AdsDatePicker mode="range" onValueChange={setPeriodo} value={periodo} />
</AdsField>
```

O locale padrão é `pt-BR`; use `locale`, `firstDayOfWeek` e `labels` para outros
idiomas. A renderização inicial depende só das props, o que evita erros de
hidratação; a data atual só é lida ao abrir o calendário.

## Barra de filtros

O `AdsFilterBar`, de `@dvmarques/admin-ds-admin`, compõe filtros de texto, seleção
(`select`), seleção múltipla (`multiselect`), data (`date`) e intervalo
(`date-range`), com os filtros ativos como chips removíveis e a ação "Limpar
filtros". É um Client Component e o estado é do consumidor: `value` é um objeto
por `id` de filtro e `onChange` recebe o objeto completo, sem chaves vazias. A
barra não consulta dados, não lê a URL e não importa o roteador do Next.js.
O `id` de cada filtro deve ser único na barra também depois da sanitização
usada nos ids do DOM, que remove caracteres fora de `[A-Za-z0-9_-]` (`a b` e
`ab` colidem).
Em telas estreitas os campos ficam recolhidos atrás de um botão (use
`defaultExpanded` ou `expanded`/`onExpandedChange`); `disabled` e `loading`
cobrem os demais estados, e `labels` e `locale` ajustam os textos.

O exemplo abaixo persiste o filtro em `searchParams`. A página (Server
Component) repassa os parâmetros, e o Client Component guarda os valores em
estado local, inicializado por eles, e atualiza esse estado na hora a cada
`onChange`. Cada emissão de `onChange` parte do `value` atual; se o
consumidor só aplicasse o valor quando a URL mudasse, duas ações seguidas antes
da navegação fariam a segunda desfazer a primeira. A URL é atualizada depois:
a digitação usa uma pausa (debounce), e "Limpar filtros" e os demais filtros
navegam na hora, cancelando a atualização pendente do texto. Se a URL mudar por
fora (por exemplo, com Voltar), os parâmetros são reaplicados.
`router.replace` usa `{ scroll: false }` para a página não voltar ao topo, e
`useTransition`, que é opcional, liga o `loading` da barra enquanto a navegação
acontece.

```tsx
// app/usuarios/page.tsx (Server Component)
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const params = await searchParams;
	return <UsuariosFiltros params={params} />;
}
```

```tsx
// app/usuarios/usuarios-filtros.tsx
'use client';

import {
	AdsFilterBar,
	type AdsFilterDefinition,
	type AdsFilterValues,
} from '@dvmarques/admin-ds-admin';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

type Params = Record<string, string | string[] | undefined>;

const filters: AdsFilterDefinition[] = [
	{ id: 'q', type: 'text', label: 'Busca' },
	{
		id: 'status',
		type: 'select',
		label: 'Status',
		options: [
			{ value: 'ativo', label: 'Ativo' },
			{ value: 'inativo', label: 'Inativo' },
		],
	},
	{ id: 'periodo', type: 'date-range', label: 'Período' },
];

const first = (params: Params, key: string) => [params[key]].flat()[0];

function fromParams(params: Params): AdsFilterValues {
	const value: AdsFilterValues = {};
	const q = first(params, 'q');
	if (q) value.q = q;
	const status = first(params, 'status');
	if (status) value.status = status;
	const start = first(params, 'de');
	const end = first(params, 'ate');
	if (start || end) value.periodo = { start: start ?? null, end: end ?? null };
	return value;
}

function toQuery(next: AdsFilterValues) {
	const query = new URLSearchParams();
	if (typeof next.q === 'string') query.set('q', next.q);
	if (typeof next.status === 'string') query.set('status', next.status);
	if (next.periodo && !Array.isArray(next.periodo) && typeof next.periodo === 'object') {
		if (next.periodo.start) query.set('de', next.periodo.start);
		if (next.periodo.end) query.set('ate', next.periodo.end);
	}
	return query.toString();
}

export function UsuariosFiltros({ params }: { params: Params }) {
	const router = useRouter();
	const pathname = usePathname();
	const [pending, startTransition] = useTransition();
	// Estado local aplicado na hora: o texto aparece a cada tecla e ações seguidas partem
	// sempre do valor mais recente. A URL é atualizada depois.
	const [value, setValue] = useState(() => fromParams(params));
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	// Set: pode haver várias navegações próprias em andamento ao mesmo tempo.
	const ownQueries = useRef(new Set<string>());
	const urlQuery = toQuery(fromParams(params));
	useEffect(() => () => clearTimeout(timer.current), []);
	useEffect(() => {
		// URL alterada fora deste componente (por exemplo, com Voltar): reaplica os parâmetros.
		if (ownQueries.current.delete(urlQuery)) return;
		// Cancela a navegação pendente da digitação para não sobrescrever a URL externa.
		clearTimeout(timer.current);
		setValue(fromParams(params));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [urlQuery]);

	function navigate(next: AdsFilterValues) {
		const query = toQuery(next);
		if (query !== urlQuery) ownQueries.current.add(query);
		startTransition(() => {
			router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
		});
	}

	function onChange(next: AdsFilterValues) {
		const { q: nextText = '', ...nextOthers } = next;
		const { q: text = '', ...others } = value;
		// Só a digitação usa debounce; "Limpar filtros" e os outros filtros navegam na hora.
		const cleared = Object.keys(next).length === 0;
		const typing = !cleared && nextText !== text && toQuery(nextOthers) === toQuery(others);
		clearTimeout(timer.current);
		setValue(next);
		if (typing) {
			timer.current = setTimeout(() => navigate(next), 300);
			return;
		}
		navigate(next);
	}

	return <AdsFilterBar filters={filters} loading={pending} onChange={onChange} value={value} />;
}
```

## Tabela inteligente

O `AdsSmartTable`, de `@dvmarques/admin-ds-admin`, compõe `AdsTable`, `AdsPagination`,
`AdsSkeleton` e `AdsEmptyState` com ordenação, seleção de linhas e visibilidade
de colunas. É um Client Component e todo o estado é do consumidor: a tabela não
busca, ordena nem pagina dados, e as `rows` já chegam processadas. Como `cell` e
`getRowId` são funções, use-a dentro de um Client Component.

- Ordenação: `sort` (`{ columnId, direction } | null`) e `onSortChange`. O clique
  cicla ascendente, descendente e nenhuma; colunas com `sortable` ganham um botão
  e `aria-sort` no cabeçalho.
- Seleção: `onSelectionChange` habilita a coluna de seleção; `selectedIds` é o
  estado. `selectionMode="single"` usa botões de opção. "Selecionar todas" age só
  na página e fica indeterminado quando parcial; ids de outras páginas são
  preservados. `getRowLabel` nomeia o controle de cada linha.
- Colunas: `onHiddenColumnsChange` habilita o seletor "Colunas";
  `hiddenColumnIds` é o estado. `hideable: false` fixa uma coluna e a última
  visível não pode ser ocultada.
- Estados: `loading`, `error` (com `onRetry`) e `emptyState`; a precedência é
  erro, carregamento e vazio.
- Opcionais: `filters` (slot acima, por exemplo `AdsFilterBar`) e `pagination`
  (props de `AdsPagination`, inclusive `renderPageLink`).
- A tabela rola na horizontal dentro de uma região nomeada e focável por teclado,
  sem ocultar colunas. `labels` ajusta os textos (pt-BR por padrão).

A página (Server Component) lê `searchParams`, consulta e ordena os dados e
repassa `rows`, `page`, `pageCount`, `sort` e os próprios parâmetros. Os links
de página e a ordenação partem dos parâmetros atuais e trocam só a própria
chave, então filtros de um `AdsFilterBar` na mesma URL são preservados. Ordenar
volta à primeira página (apaga `pagina`), e a URL não fica com `?` vazio. A
seleção guarda ids de todas as páginas; o contador mostra quantas estão na
página exibida, e o exemplo oferece um botão para limpá-la. Com `AdsListFlow` e
ações em massa, o foco após limpar a seleção é tratado pelo pacote `admin` (ver
abaixo).

```tsx
// app/usuarios/usuarios-tabela.tsx
'use client';

import { AdsSmartTable, type AdsSmartTableSort } from '@dvmarques/admin-ds-admin';
import { AdsButton } from '@dvmarques/admin-ds-components';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';

type Params = Record<string, string | string[] | undefined>;

interface Usuario {
	id: string;
	nome: string;
	perfil: string;
}

function formatReadableSearchQuery(serialized: string) {
	if (!serialized) return '';
	return serialized.replace(/%3A/gi, ':');
}

// Parte dos parâmetros atuais e troca só as chaves informadas (null apaga a chave).
function withParams(params: Params, changes: Record<string, string | null>) {
	const query = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		for (const item of [value].flat()) if (item !== undefined) query.append(key, item);
	}
	for (const [key, value] of Object.entries(changes)) {
		if (value === null) query.delete(key);
		else query.set(key, value);
	}
	return formatReadableSearchQuery(query.toString());
}

function selectionFocusWasLost(doc: Document = document) {
	const active = doc.activeElement;
	return !active || active === doc.body;
}

function applyPendingClearSelectionFocus(
	pending: HTMLElement | null,
	root: HTMLElement | null,
	doc: Document = document,
): 'idle' | 'waiting' | 'dropped' | 'applied' {
	if (pending === null) return 'idle';
	const focusLost = selectionFocusWasLost(doc);
	if (!focusLost && root && !root.contains(doc.activeElement)) return 'dropped';
	if (pending.isConnected) return 'waiting';
	if (!focusLost) return 'dropped';
	const selectAll = root?.querySelector<HTMLInputElement>(
		'thead .ads-smart-table-select-cell input[type="checkbox"]',
	);
	const scrollRegion = root?.querySelector<HTMLElement>('.ads-smart-table-scroll');
	if (selectAll && !selectAll.disabled) selectAll.focus();
	else scrollRegion?.focus();
	return 'applied';
}

export function UsuariosTabela({
	rows,
	page,
	pageCount,
	sort,
	params,
}: {
	rows: Usuario[];
	page: number;
	pageCount: number;
	sort: AdsSmartTableSort | null;
	params: Params;
}) {
	const router = useRouter();
	const pathname = usePathname();
	const [selected, setSelected] = useState<string[]>([]);
	const [hidden, setHidden] = useState<string[]>([]);
	const rootRef = useRef<HTMLDivElement>(null);
	const pendingClearRef = useRef<HTMLElement | null>(null);
	const href = (changes: Record<string, string | null>) => {
		const query = withParams(params, changes);
		return query ? `${pathname}?${query}` : pathname;
	};

	function onSortChange(next: AdsSmartTableSort | null) {
		// Ordenar volta à primeira página; os demais parâmetros (filtros) são mantidos.
		const ordem = next ? `${next.columnId}:${next.direction}` : null;
		router.replace(href({ ordem, pagina: null }), { scroll: false });
	}

	function clearSelection(event: MouseEvent<HTMLButtonElement>) {
		pendingClearRef.current = event.currentTarget;
		setSelected([]);
	}

	useLayoutEffect(() => {
		const result = applyPendingClearSelectionFocus(pendingClearRef.current, rootRef.current);
		if (result === 'dropped' || result === 'applied') pendingClearRef.current = null;
	}, [selected]);

	return (
		<div ref={rootRef}>
			{selected.length > 0 ? (
				<AdsButton onClick={clearSelection} size="sm" variant="secondary">
					Limpar seleção
				</AdsButton>
			) : null}
			<AdsSmartTable<Usuario>
				caption="Usuários"
				columns={[
					{ id: 'nome', label: 'Nome', sortable: true, hideable: false, cell: (u) => u.nome },
					{ id: 'perfil', label: 'Perfil', sortable: true, cell: (u) => u.perfil },
				]}
				getRowId={(u) => u.id}
				getRowLabel={(u) => u.nome}
				hiddenColumnIds={hidden}
				onHiddenColumnsChange={setHidden}
				onSelectionChange={setSelected}
				onSortChange={onSortChange}
				pagination={{
					page,
					pageCount,
					renderPageLink: (target, { children, ...props }) => (
						<Link
							href={href({ pagina: target > 1 ? String(target) : null })}
							scroll={false}
							{...props}
						>
							{children}
						</Link>
					),
				}}
				rows={rows}
				selectedIds={selected}
				sort={sort}
			/>
		</div>
	);
}
```

Ao limpar a seleção, o foco vai ao checkbox "Selecionar todas as linhas da página"
ou, se ele não existir, à região rolável da tabela, e só quando o botão some e o
foco se perdeu (`body` ou `null`), no mesmo espírito da barra de ações em massa.

Para combinar com o `AdsFilterBar`, passe-o em `filters`; os dois seguem
independentes. Como os links partem dos parâmetros atuais, mudar de página ou de
ordenação mantém os filtros. O consumidor decide, por exemplo, limpar a seleção
quando o filtro muda.

## Fluxos administrativos

`@dvmarques/admin-ds-admin` compõe os componentes públicos em fluxos recorrentes. Todo o
estado (seleção, filtros, etapa ativa, abertura do diálogo) é do consumidor: os
fluxos não persistem nem enviam dados, não leem a URL e não usam o roteador do
Next.js. São Client Components; funções como `validate` e `cell` não atravessam
a fronteira de um Server Component, então use-os dentro de um Client Component
(`"use client"`).

### Listagem com ações em massa (`AdsListFlow`)

`AdsListFlow` aceita as props de `AdsSmartTable` e acrescenta `filterBar` (props
de `AdsFilterBar`), `bulkActions` e `onClearSelection`. A `AdsBulkActionBar` só
aparece com itens em `selectedIds`, anuncia a quantidade por uma região de
status e, para não duplicar o anúncio, a contagem da própria tabela fica vazia
quando `bulkActions` é informado. "Limpar seleção" chama `onClearSelection` ou,
por padrão, `onSelectionChange([])`. Quando a barra some com o foco num controle
dela, o foco vai ao checkbox do cabeçalho ou à região da tabela. O slot `filters`
da tabela é ocupado pelo fluxo; para outro arranjo, componha `AdsSmartTable`
diretamente.

O exemplo abaixo exclui os selecionados com confirmação. `pending` impede o
envio duplo enquanto a exclusão acontece; no sucesso, o diálogo fecha e a
seleção é limpa no mesmo passo, e no erro o diálogo continua aberto com a
mensagem.

```tsx
'use client';

import {
	AdsConfirmDialog,
	AdsListFlow,
	type AdsFilterDefinition,
	type AdsFilterValues,
	type AdsSmartTableColumn,
} from '@dvmarques/admin-ds-admin';
import { AdsButton, type AdsPaginationProps } from '@dvmarques/admin-ds-components';
import { useState } from 'react';

interface Usuario {
	id: string;
	nome: string;
	email: string;
}

const columns: AdsSmartTableColumn<Usuario>[] = [
	{ id: 'nome', label: 'Nome', cell: (u) => u.nome },
	{ id: 'email', label: 'E-mail', cell: (u) => u.email },
];

const filterDefinitions: AdsFilterDefinition[] = [{ id: 'q', type: 'text', label: 'Busca' }];

export function Usuarios({
	rows,
	filters,
	onFiltersChange,
	pagination,
	deleteUsers,
}: {
	rows: Usuario[];
	filters: AdsFilterValues;
	onFiltersChange: (next: AdsFilterValues) => void;
	pagination: AdsPaginationProps;
	deleteUsers: (ids: string[]) => Promise<void>;
}) {
	const [selected, setSelected] = useState<string[]>([]);
	const [confirming, setConfirming] = useState(false);
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const count = selected.length;

	async function confirmDelete() {
		setPending(true);
		setError(null);
		try {
			await deleteUsers(selected);
			setSelected([]);
			setConfirming(false);
		} catch {
			setError('Não foi possível excluir. Tente novamente.');
		} finally {
			setPending(false);
		}
	}

	return (
		<>
			<AdsListFlow<Usuario>
				bulkActions={
					<AdsButton onClick={() => setConfirming(true)} size="sm" variant="danger">
						Excluir selecionados
					</AdsButton>
				}
				caption="Usuários"
				columns={columns}
				filterBar={{ filters: filterDefinitions, value: filters, onChange: onFiltersChange }}
				getRowId={(u) => u.id}
				getRowLabel={(u) => u.nome}
				onSelectionChange={setSelected}
				pagination={pagination}
				rows={rows}
				selectedIds={selected}
			/>
			<AdsConfirmDialog
				description="Esta ação não pode ser desfeita."
				onConfirm={confirmDelete}
				onOpenChange={(open) => {
					setConfirming(open);
					if (!open) setError(null);
				}}
				open={confirming}
				pending={pending}
				title={count === 1 ? 'Excluir 1 item?' : `Excluir ${count} itens?`}
			>
				{error ? <p role="alert">{error}</p> : null}
			</AdsConfirmDialog>
		</>
	);
}
```

`AdsConfirmDialog` usa `AdsDialog`. O foco inicial vai ao primeiro controle
interativo elegível de `children` (não desabilitado, visível e não inerte) e, sem
esse controle, a "Cancelar"; por isso, na composição padrão, e com conteúdo apenas
informativo, o foco inicial é "Cancelar". `Escape` e o
clique fora cancelam (`onOpenChange(false)`) e `onConfirm` não fecha o diálogo.
`pending` deixa as ações indisponíveis com `aria-disabled` (o botão focado não
perde o foco) e suspende `Escape` e o clique fora, mesmo com `closeOnEscape` ou
`closeOnBackdrop` informados. Ao fechar, o foco volta ao elemento que abriu o
diálogo; se ele saiu da página, vai a `returnFocusRef`, quando informado.
`destructive` (padrão) usa a variante de perigo e o papel `role="alertdialog"`;
com `destructive={false}` o papel é `dialog`. `role` explícito prevalece (por
exemplo `role="dialog"` para manter o papel anterior). `AdsDialogProps` também
expõe `role` (`dialog` | `alertdialog`); `AdsDrawer` continua `dialog`. Título e
descrição permanecem associados nos dois casos.

### Formulário em etapas (`AdsStepForm`)

O consumidor guarda os dados e a etapa ativa; o componente cuida do indicador,
da validação por etapa, do foco e da confirmação final.

```tsx
const [step, setStep] = useState('account');
const steps = [
	{ id: 'account', label: 'Conta', validate: () => name !== '', content: <AccountFields /> },
	{ id: 'review', label: 'Confirmação', content: <Summary /> },
];

<AdsStepForm
	activeStepId={step}
	aria-label="Novo usuário"
	onActiveStepChange={setStep}
	onSubmit={save}
	steps={steps}
/>;
```

- `validate` pode ser síncrona ou retornar `Promise<boolean>`. Com uma Promise, o
  formulário fica com `aria-busy`, anuncia `labels.validating`, mostra o
  carregamento no botão acionado e deixa as ações com `aria-disabled` (o foco não
  se perde) até resolver; rejeitar equivale a `false`, e um resultado que chega
  depois de a etapa mudar ou do desmonte é descartado. Os campos ficam inertes
  durante a espera e editar um campo cancela a validação pendente (acione
  "Próxima" de novo), e alterar por código o valor de um campo nativo da etapa
  durante a espera descarta o resultado. Para mudanças sem campo nativo, use
  `validationRevision` conforme abaixo. Retorno síncrono continua sendo tratado
  de forma síncrona.
- O indicador de etapas navega para etapas anteriores e, adiante, apenas para as
  que já foram validadas ao avançar (a atual e as intermediárias incluídas). Editar
  uma etapa remove essa marca, e "Próxima" a revalida. A marca depende de eventos
  `change` borbulhantes nos campos da etapa ou da revisão explícita.
- `validate` roda ao avançar e ao confirmar; com `false`, a etapa não
  muda, um alerta é exibido e o foco vai ao primeiro campo `aria-invalid="true"`
  (ou ao título da etapa). Os erros de campo são do consumidor e devem ser
  definidos no mesmo ciclo em que `validate` retorna: com `AdsField`, informe
  `validationState="error"` (é ele que define `aria-invalid`) e a mensagem em
  `error`. O alerta some quando uma edição torna a etapa válida.
- Ao mudar `activeStepId`, o foco vai ao título da etapa e "Etapa X de N: rótulo"
  é anunciado; na renderização inicial o foco não se move.
- As etapas inativas ficam montadas e ocultas, então os dados (inclusive de campos
  não controlados) permanecem ao voltar. Voltar não valida.
- A última etapa mostra "Confirmar" (`labels.submit`), que valida e chama
  `onSubmit`. Inclua nela um resumo para revisão. `submitting` desabilita as
  ações e define `aria-busy`. `Enter` em um campo não envia nem avança.

#### Revisão explícita para widgets e dados externos

Cada `AdsStepDefinition` aceita `validationRevision?: string | number`. Use um
contador ou chave semântica estável; altere a revisão na mesma atualização de
estado dos dados relevantes. A primeira observação estabelece a base e renders com
a mesma revisão não invalidam. Adicionar ou remover a revisão de um id existente
também conta como mudança.

```tsx
const [selection, setSelection] = useState({ value: 'editor', revision: 0 });

const changeSelection = (value: string) =>
	setSelection((current) =>
		current.value === value ? current : { value, revision: current.revision + 1 },
	);

const accessStep: AdsStepDefinition = {
	id: 'access',
	label: 'Acesso',
	content: <CustomWidget value={selection.value} onValueChange={changeSelection} />,
	validate: () => validateAccess(selection.value),
	validationRevision: selection.revision,
};
```

A revisão invalida a etapa e todas as posteriores, mesmo quando ela está oculta.
Se uma anterior estiver pendente, Próxima/Confirmar anuncia `labels.revalidate`,
solicita retorno à primeira pendente por `onActiveStepChange` e combina esse texto
com o anúncio da etapa de destino quando o consumidor aplica o id. Etapas
explicitamente invalidadas usam `labels.requiresRevision` e
`data-state="needs-revision"` no indicador em vez de `labels.upcoming`.
Em `AdsStepFormLabels`, `requiresRevision` e `revalidate` são opcionais e usam os
padrões em pt-BR quando omitidas.
Qualquer revisão alterada durante validação assíncrona descarta o resultado,
inclusive na confirmação final, e libera o carregamento. A Promise do
consumidor não é abortada; gerencie cancelamento ou efeitos colaterais na
aplicação. Sem a revisão, dados externos não são detectados automaticamente.
Consulte a story `StepFormWithExternalRevision` para um exemplo executável.

## Paginação adaptativa e rodapé opcional

`AdsPagination` observa a largura real do contêiner e dos controles, preservando
primeira, atual e última página. `siblingCount` limita os adjacentes; uma lacuna
unitária usa o número da página quando cabe. Se faltam slots para reticências,
elas cedem espaço aos números obrigatórios. Se o conjunto mínimo não cabe fisicamente,
a região "Controles de paginação roláveis" permite rolar e receber foco, com
folga vertical para bordas, hover e foco. Os dígitos usam largura estável pelo
total de páginas. SSR produz HTML determinístico; a medição começa após montagem.

A adaptação reduz a lista calculada por `siblingCount` (padrão 1, até sete
itens numéricos/reticências para coleções extensas); ela não acrescenta mais
adjacentes só porque o contêiner ficou largo. Para ampliar essa lista, configure
`siblingCount`. Totais pequenos mantêm a exibição completa quando couber.

O padrão continua texto "Anterior"/"Próxima", sem salto ou controles extras.
`navigationMode="arrows"`, `previousContent`, `nextContent`, `showFirstLast`,
`showPageJump` e `loading` são opcionais. `labels` personaliza nomes acessíveis,
`previousText`/`nextText`, salto, erro e nome da região rolável. As props
públicas e `renderPage` legado continuam disponíveis; prefira `renderPageLink`
e espalhe as props recebidas no link, sem envolver um botão em uma âncora.

Ao trocar `labels.previousText` ou `labels.nextText`, atualize também
`labels.previous` ou `labels.next`: o nome acessível deve conter o texto
visível, inclusive com `previousContent`/`nextContent` customizados. Exemplo:
`labels={{ previousText: "Voltar", previous: "Voltar uma página", nextText: "Avançar", next: "Avançar uma página" }}`.
Se um nível (provider ou prop local) muda só o texto, sem o nome correspondente
no mesmo nível, o nome acessível deriva do texto efetivo em vez de herdar um
nome incompatível do nível anterior ou o padrão pt-BR; um nome herdado que já
contém o novo texto, e nomes explícitos definidos no mesmo nível ou na prop
local, são preservados. Sem nenhum override, valem os padrões
"Anterior"/"Página anterior" e "Próxima"/"Próxima página". No modo de setas
sem texto, mantenha nomes acessíveis descritivos.

```tsx
<AdsPagination
	page={page}
	pageCount={pageCount}
	onPageChange={setPage}
	navigationMode="arrows"
	showPageJump
	loading={pending}
/>
```

O salto aceita inteiro decimal entre 1 e `pageCount`, por Enter ou "Ir";
vazio, fração, expoente, fora da faixa e página atual não navegam. O campo
sincroniza mudanças externas de página e total. Não cria form, podendo ser
usado dentro do formulário do consumidor. Com `renderPageLink`, "Ir" é o link
do consumidor e Enter ativa esse mesmo link; o callback de paginação não é
chamado nesse modo. Loading usa `aria-disabled` e `aria-busy`, mantém os links
e botões focáveis e bloqueia ativações, sem fazer busca de dados. O consumidor
sinaliza o loading enquanto sua navegação estiver pendente.

Quando `pageCount` positivo torna `page` inválida, a página visual é limitada
ao intervalo e `onPageChange` solicita a correção em efeito, uma vez por
combinação inválida; o consumidor deve atualizar estado e dados. A solicitação
é adiada durante loading e nunca ocorre com total zero. No modo somente de
links, o consumidor normaliza URL e dados: não há redirecionamento automático.
Mudanças externas não movem foco; resize/interação recuperam foco na página
atual somente se o controle focado foi removido e o foco se perdeu.

Na `AdsSmartTable`, passe essas opções em `pagination`. `pageSize` e
`onPageSizeChange` habilitam o seletor controlado, com `pageSizeOptions`
(padrão 10/25/50/100); o consumidor decide a nova página, total e busca.
`totalItems` e `pageSize` habilitam o resumo, limitado às `rows` recebidas e ao
total, inclusive última página incompleta. Sem total conhecido, página válida
ou durante loading, não é inventado um intervalo. `labels.pageSize`,
`labels.pageSummary(first,last,total)` e `labels.emptyPage` localizam o rodapé.
Loading da tabela ou de sua paginação bloqueia também o seletor. Nenhum desses
controles altera os comportamentos padrão sem as props opcionais.

O salto e o seletor usam `input type="number"` e `select` nativos com estilos
locais e tokens semânticos, em vez de `AdsInput`/`AdsSelect`. A escolha mantém
a estrutura compacta, a largura do campo e o foco sob controle desta composição;
não representa uma restrição dos componentes de formulário. O erro do salto é
comunicado por `aria-invalid`, descrição e alerta textual, sem borda de erro
específica. O campo fica `readOnly` durante loading para preservar o foco e
`disabled` quando não há páginas. O seletor é desabilitado durante loading. Estilos dedicados
para esses estados e a unificação visual com os campos do sistema ficam como
melhoria futura, preservando os contratos atuais.

Exemplos interativos: `/componentes/paginacao` no admin-demo e stories
Navigation/Components (PaginationResponsive, PaginationLocalizedLoading) e
Layout/SmartTable (PaginationFooter). Os apps consomem os exports públicos e
CSS compilado; não é necessário configurar Tailwind no consumidor.

### AdsSmartTable: virtualização, redimensionamento e exportação

Os três recursos são opcionais e independentes; sem as props, a tabela se
comporta como antes. A tabela continua sem buscar, ordenar nem paginar dados.

```tsx
const [widths, setWidths] = useState<Record<string, number>>({});

<AdsSmartTable<Usuario>
	caption="Usuários"
	columns={columns} // com `minWidth`, `maxWidth`, `exportValue` e `exportable`
	rows={usuarios}
	getRowId={(u) => u.id}
	virtualization={{ rowHeight: 44, height: 480 }}
	columnWidths={widths}
	onColumnWidthsChange={setWidths}
	onExport={(dados) => baixar(getAdsSmartTableCsv(dados, { bom: true }))}
/>;
```

- **Virtualização.** `virtualization={{ rowHeight, height, overscan? }}` renderiza
  só as linhas visíveis em uma região rolável de altura máxima `height`, com
  cabeçalho fixo. Cada linha tem exatamente `rowHeight` pixels e o conteúdo que
  excede é cortado. A tabela expõe `aria-rowcount` (total de linhas mais o
  cabeçalho) e `aria-rowindex` em cada linha montada. A linha que contém o foco
  não é desmontada ao rolar. "Selecionar todas" e a contagem de selecionadas
  consideram todas as linhas recebidas, não só as montadas. O HTML inicial é a
  primeira janela, igual no servidor e no cliente. `overscan` omitido, `NaN` e
  infinitos usam 6; negativos viram 0; fracionários são arredondados para baixo.
- **Redimensionamento.** `onColumnWidthsChange` exibe uma alça por coluna
  (`role="separator"`, com `aria-valuenow`, `aria-valuemin` e `aria-valuemax`).
  Com o ponteiro, arraste; com o teclado, foque a alça e use ←/→ (10 px; Shift,
  50 px), Home/End (mínimo/máximo) e Enter (volta à largura automática; duplo
  clique faz o mesmo). `columnWidths` é a fonte da verdade: sem aplicar o valor
  recebido, nada muda. Limites por coluna em `minWidth` (80) e `maxWidth` (640);
  `resizable: false` remove a alça.
- **Exportação.** `onExport` exibe o botão "Exportar" na barra de ferramentas,
  desabilitado durante carregamento, erro e sem linhas, e emite `columns`
  (visíveis, na ordem exibida e com `exportable !== false`), `rows`, `records`
  (valores por id de coluna), `selectedIds` e `selectedRows`. O valor de cada
  célula vem de `exportValue` ou, na falta, do retorno de `cell` quando for texto
  ou número; conteúdo React vira `null`. `getAdsSmartTableCsv(dados, opções)` é um
  helper opcional que gera CSV (RFC 4180; `separator`, `onlySelected`, `bom`) e
  prefixa com `'` textos iniciados por `=`, `+`, `-` ou `@`
  (`neutralizeFormulas`). Gerar o arquivo e baixá-lo é do consumidor.

Textos configuráveis em `labels.export` e `labels.resizeColumn`. Exemplos:
`/componentes/tabela-avancada` no admin-demo e as stories Layout/SmartTable
(Virtualized, ResizableColumns, ExportHook).

### AdsSmartTable: linhas expansíveis e rodapé de totais

Os dois recursos são opcionais e independentes; sem as props, a tabela se
comporta como antes.

```tsx
const [expanded, setExpanded] = useState<string[]>([]);

<AdsSmartTable<Venda>
	caption="Vendas"
	columns={[
		{ id: 'cliente', label: 'Cliente', cell: (v) => v.cliente, footer: 'Total' },
		{
			id: 'valor',
			label: 'Valor',
			align: 'end',
			cell: (v) => formatarMoeda(v.valor),
			footer: formatarMoeda(vendas.reduce((soma, v) => soma + v.valor, 0)),
		},
	]}
	rows={vendas}
	getRowId={(v) => v.id}
	getRowLabel={(v) => v.cliente}
	expandedIds={expanded}
	onExpandedChange={setExpanded}
	renderExpandedRow={(v) => <p>{v.observacao}</p>}
/>;
```

- **Linhas expansíveis.** `renderExpandedRow` com `onExpandedChange` habilita a
  coluna de expansão: um botão por linha, com `aria-expanded` e `aria-controls`
  para a linha de detalhe logo abaixo, ocupando todas as colunas e presente no
  DOM só quando expandida. O estado é do consumidor (`expandedIds`), como
  seleção e colunas; `onExpandedChange` recebe a lista completa, preservando
  ids de outras páginas. `isRowExpandable` retira o botão de linhas sem
  detalhe. Textos em `labels.expandRow`, `labels.collapseRow` e
  `labels.expandColumn` (prop ou `AdsProvider`).
- **Rodapé de totais.** O campo `footer` da coluna é renderizado em `tfoot`,
  alinhado como as células da coluna e seguindo as colunas visíveis e as
  larguras controladas. O cálculo é do consumidor — total da página ou total
  geral, formatado como quiser; a tabela não soma valores e o rodapé não entra
  em `onExport`. Em carregamento, erro e vazio o rodapé não aparece.
- **Combinações.** Expansão e totais funcionam com seleção, ordenação, colunas
  ocultas, densidade, `striped` (a paridade acompanha o índice dos dados, sem
  inverter por causa do detalhe) e redimensionamento. Com virtualização
  válida, a expansão não é oferecida — a altura fixa por linha é o contrato da
  virtualização e o detalhe tem altura livre — e o rodapé de totais continua
  disponível, fixo na base da região rolável.

Exemplos: `/catalogo/smart-table` no admin-demo e a story
Layout/SmartTable (ExpandableRowsAndTotals).

## Marca no topo da sidebar (opcional)

Use `<AdsAdminShell layout="sidebar-header">` e passe `header` em
`AdsAdminShell.Sidebar` com a marca e `AdsAdminShell.SidebarToggle`.
O padrão continua `standard`, com header de largura completa. O slot aceita
ReactNode, não cria marca ou organização e, ausente, não cria bloco vazio.
No desktop opt-in, topo da sidebar e header compartilham altura natural por CSS
grid/subgrid; navegação e main rolam separadamente. O controle circular com chevron fica na divisória,
sem empilhar marca e botão nem aumentar a altura do topo. Use `ads-admin-shell-sidebar-label` no nome para ocultá-lo visualmente
no desktop recolhido, preservando o nome acessível.

Mantenha `NavigationTrigger` no header principal: o toggle desktop fica oculto no
mobile. O slot `header` aparece no Drawer aberto; componha também uma identificação
compacta no header móvel. O consumidor esconde essa alternativa no desktop.

```tsx
<AdsAdminShell layout="sidebar-header">
	<AdsAdminShell.Header>
		<AdsAdminShell.NavigationTrigger />
		{/* ações do consumidor e identificação compacta móvel */}
	</AdsAdminShell.Header>
	<AdsAdminShell.Body>
		<AdsAdminShell.Sidebar
			header={
				<>
					<span className="ads-admin-shell-sidebar-label">Minha aplicação</span>
					<AdsAdminShell.SidebarToggle />
				</>
			}
		>
			{/* organização opcional e navegação */}
		</AdsAdminShell.Sidebar>
		<AdsAdminShell.Main>Conteúdo</AdsAdminShell.Main>
	</AdsAdminShell.Body>
</AdsAdminShell>
```

`--ads-sidebar-active-background` personaliza apenas o fundo do item ativo
(fallback `--ads-color-surface-selected`). Texto, faixa lateral e foco permanecem
independentes. O demo sobrescreve essa variável somente no light.
Veja as stories **Marca na sidebar** e `/catalogo/admin-shell`.
Estado controlado/não controlado, SSR/hidratação e persistência do consumidor seguem
os contratos anteriores; não há dependências novas.

Cada item de `AdsOrganizationSwitcher.organizations` aceita `avatarTone` (tons de `AdsAvatar`, padrão `neutral`). O tom vale no gatilho e na opção da lista; `primary` usa o mesmo fundo semântico do avatar da conta no demo. Logos e fallback continuam funcionando.

O seletor expandido preenche a largura de seu contêiner, independente do nome; use um contêiner com largura limitada para restringi-lo. No recolhido, somente a cor da borda fica transparente, preservando a geometria. Na composição sidebar-header, o item ativo recolhido mede 2,75rem quadrados; seu recuo lateral é compartilhado pelo expandido e considera a largura útil com scrollbar.

Na composição sidebar-header expandida, o seletor e o destaque de um item raiz ativo compartilham os limites laterais, preservando a posição de avatar/texto. O demo mantém a coordenada do símbolo ao recolher e omite mobileTitle para identificar o menu somente por logo/Admin DS; aria-label continua nomeando o diálogo. O menu móvel do shell preenche toda a viewport; o Drawer genérico mantém sua largura padrão e ocupa toda a altura em telas estreitas, sem herdar o max-height do diálogo.

O destaque recolhido tem dimensões explícitas de 2,75rem. Os containers de consulta ficam no conteúdo da navegação e no seletor expandido, já descontada a scrollbar; não no próprio elemento rolável. Isso preserva proporção e alinhamento com scrollbar nativa visível. O smoke desativa --hide-scrollbars no Chromium para validar o comportamento real.

Na composição desktop `sidebar-header`, os ícones de `NavigationItem` (envolvidos em `.ads-sidebar-icon`) e `NavigationGroup` mantêm a coordenada horizontal ao expandir/recolher. O eixo usa o centro do destaque selecionado compacto, considerando a área útil com scrollbar. O avatar de `AdsOrganizationSwitcher` compartilha esse eixo e também permanece estável entre estados. O destaque ativo continua com 44 px no recolhido, com o ícone centralizado. Em navegadores com scrollbar clássica, o espaço lateral da scrollbar é reservado mesmo sem overflow (`scrollbar-gutter: stable`), evitando deslocamentos quando a rolagem passa a ser necessária. O menu móvel mantém sua composição completa.

## Texto em atualização: AdsLoadingText

Use `AdsLoadingText` quando o conteúdo textual permanecer conhecido mas puder ser atualizado durante processamento ou polling. Não inicia requisições e não substitui `AdsLoadingIndicator` (status acessível) ou `AdsSkeleton` (conteúdo ainda indisponível).

```tsx
import { AdsLoadingText } from '@dvmarques/admin-ds-components';

<AdsLoadingText loading={emProcessamento} speed="normal">
	Processando registros...
</AdsLoadingText>;
```

A API inclui `loading` (falso por padrão), `speed` (`slow`, `normal`, `fast`), `as` (elemento semântico, padrão `span`) e `className`/atributos HTML. O ciclo normal dura 2,5 segundos. Estilos vêm do CSS público `@dvmarques/admin-ds-components/styles.css` com tokens semânticos; o efeito respeita temas claro/escuro e fica estático com `prefers-reduced-motion` ou cores forçadas. Não há anúncio automático por leitor de tela: para progresso importante, forneça uma região de status acessível separada, evitando anúncios repetidos a cada polling.

Veja as stories `Primitives/LoadingText` e o catálogo `/catalogo/loading-text`.

## AdsCombobox e AdsAutocomplete — migração de react-select (#142)

AdsCombobox pesquisa e seleciona entre opções fornecidas pela aplicação, que pode atualizá-las dinamicamente. AdsAutocomplete usa a mesma base e também aceita opções locais, mas oferece loadOptions(query, signal) para gerenciar buscas assíncronas, debounce e descarte de respostas obsoletas. Ambos aceitam defaultValue ou value/onValueChange; inputValue/onInputValueChange controla o texto separadamente. Se inputValue controlado divergir do rótulo da opção selecionada, o texto é livre e o value antigo não é enviado por name. Use requestKey em AdsAutocomplete para identificar a origem dos dados: ao mudar, a consulta pendente é abortada e a busca refeita (trocar apenas a identidade de loadOptions não refaz a busca). O callback onInputValueChange recebe também o motivo (input, select ou clear). renderOption personaliza cada item. Os papéis ARIA, o popover em portal, o foco e os IDs estáveis são responsabilidade da biblioteca.

### Exemplo local

```tsx
'use client';
import { AdsCombobox, AdsAutocomplete, AdsField } from '@dvmarques/admin-ds-components';

const options = [
	{ value: 'SP', label: 'São Paulo' },
	{ value: 'RJ', label: 'Rio de Janeiro' },
];
export function Estado() {
	return (
		<AdsField label="Estado">
			<AdsAutocomplete options={options} name="uf" defaultValue="SP" />
		</AdsField>
	);
}
```

### Exemplo remoto

```tsx
'use client';
import { AdsAutocomplete, AdsField } from '@dvmarques/admin-ds-components';

export function EstadoRemoto() {
	return (
		<AdsField label="Estado remoto">
			<AdsAutocomplete
				name="uf"
				debounceMs={300}
				loadOptions={async (query, signal) => {
					const response = await fetch('/api/estados?q=' + encodeURIComponent(query), { signal });
					if (!response.ok) throw new Error('Falha na consulta');
					return response.json();
				}}
			/>
		</AdsField>
	);
}
```

Migração de seletores existentes: para listas locais, usar AdsAutocomplete com options (ou AdsCombobox para seleção básica); para carregamento assíncrono, usar AdsAutocomplete com loadOptions. O formato { value, label } permanece, mas a API de seleção recebe e emite a string value, não o objeto como react-select. A personalização de rótulos via formatOptionLabel pode ser adaptada para renderOption. Não são necessários menuPortalTarget nem menuPosition; o sistema existente de overlays fornece portal, tema, empilhamento e reposicionamento dentro de AdsDialog e contêineres com scroll. Consumidores Next.js devem manter a interação em Client Components.

O debounce padrão é 250ms; consultas começam após um caractere. O AbortSignal pode cancelar HTTP, e mesmo provedores que não respeitam o sinal têm respostas obsoletas descartadas. Um texto digitado não se torna automaticamente uma opção válida; ao submeter, o input oculto name contém apenas o value selecionado. Limpar ou selecionar mantém o foco no campo. Para seleção múltipla, use a evolução separada da issue #143.

Ao modificar o texto depois de uma seleção, o componente limpa automaticamente o value anterior e emite onValueChange(null, null); o consumidor deve atualizar o value controlado para evitar enviar valor obsoleto. Resultados assíncronos permanecem vinculados ao termo consultado. O campo desabilitado não inicia novas requisições.

Opções de `AdsCombobox` e `AdsAutocomplete` podem incluir `icon` (nome de `AdsIcon`) ou `avatar: { src, fallback }`; o avatar tem precedência quando ambos são fornecidos. O elemento é decorativo e aparece na lista e na seleção. Use `showOptionVisuals={false}` para ocultar os elementos sem alterar valores. `renderOption` personaliza o conteúdo ao lado do elemento; não repita nele o mesmo ícone. Para opções remotas pré-selecionadas, forneça `selectedOption` com os dados visuais.

## AdsSelect: placeholder opcional e texto longo (#140)

`AdsSelect` continua sendo o `<select>` nativo. A prop `placeholder` é **opt-in**: sem ela nada muda para as chamadas existentes, inclusive as que usam uma primeira `<option value="">`.

```tsx
'use client';
import { useState } from 'react';
import { AdsField, AdsSelect } from '@dvmarques/admin-ds-components';

export function Equipe() {
	const [team, setTeam] = useState<string | null>(null);
	return (
		<AdsField label="Equipe">
			<AdsSelect
				name="team"
				onChange={(event) => setTeam(event.target.value)}
				placeholder="Selecione…"
				required
				value={team}
			>
				<option value="">Sem equipe</option>
				<option value="fin">Financeiro</option>
			</AdsSelect>
		</AdsField>
	);
}
```

### Ausência versus valor vazio

| Valor (`value`/`defaultValue`)   | Com `placeholder`                         | Em `required` | Em `FormData`       |
| -------------------------------- | ----------------------------------------- | ------------- | ------------------- |
| `null` ou omitido (não control.) | Exibe o placeholder (ausência)            | Inválido      | Não é enviado       |
| `""`                             | Seleciona a opção **real** de valor vazio | Válido        | Enviado como `""`   |
| qualquer outro valor             | Seleciona a opção correspondente          | Válido        | Enviado normalmente |

- A ausência é a primeira `<option>` nativa (`value=""`, desabilitada após a montagem), isto é, a _placeholder label option_ do HTML: `checkValidity()`, `reportValidity()` e a mensagem do navegador funcionam sem sentinelas, e nenhum identificador interno chega ao DOM, ao `onChange` ou ao `FormData`. A opção real `""` é distinguida por identidade, não pelo texto do valor.
- O placeholder não pode ser reescolhido pelo usuário (opção desabilitada). Para voltar à ausência, controle o valor com `null` ou use o reset do formulário. O reset restaura o valor inicial (`defaultValue`, ou ausência).
- Valores externos, reset e mudanças de `value` não emitem `onChange`. Se o consumidor não atualizar `value`, a escolha do usuário é revertida, como em um `select` controlado do React.
- Sem `placeholder`, `null` em `value`/`defaultValue` equivale a `""`. `multiple` ignora o placeholder.
- Em testes, selecione a opção real vazia por rótulo ou índice (`selectOptions(select, 'Sem equipe')`): selecionar por valor `""` alcançaria a opção de ausência desabilitada.
- Antes da hidratação, o HTML do servidor já exibe o placeholder (primeira opção) e sem JavaScript o formulário envia o valor vazio, como o `select` nativo.
- **Migração: não duplique a opção vazia.** O `placeholder` já cria a opção de ausência. Se o select tinha uma `<option value="">Escolha</option>` manual apenas para essa função, **remova-a** ao adotar `placeholder`; mantida junto dele, ela vira uma segunda opção vazia (uma opção real de valor `""`, válida em `required`). Mantenha a opção manual somente quando `""` for um valor de negócio.
- **Janela sem JavaScript ou pré-hidratação:** nela a opção de ausência ainda é habilitada e selecionável; o valor continua `""`, `required` a invalida e um formulário não obrigatório envia `""`. Ela é desabilitada ao hidratar.
- `data-ads-select-placeholder` é detalhe interno, **não** contrato público: não use em seletores, testes ou estilos da aplicação.

### Texto longo e estados

O texto da opção selecionada é truncado com reticências dentro da caixa do controle, sem invadir a seta (o recuo de `2,25rem` é preservado, inclusive em RTL) e sem alargar o contêiner; o rótulo completo continua como texto da opção, exposto pela semântica nativa. O estilo é escopado a `select.ads-select` simples (não afeta `multiple` nem os demais controles de `formControlClasses()`). O placeholder aparece com a cor `--ads-color-text-muted` e texto explícito; a atenuação é só reforço visual (no tema escuro e com `prefers-contrast: more` ela quase não difere do texto selecionado), e o diferencial é o texto explícito da ausência. Em `forced-colors` valem as cores do sistema. A atenuação usa `:has()` (navegadores modernos); sem suporte, só ela se perde, e o restante segue igual.

Limitações: a aparência da lista aberta é do navegador; as validações automatizadas do `placeholder` usam React 19; Firefox e WebKit são verificados pela CI do repositório. A prova histórica com React 18 não constitui suporte no contrato atual. Veja as stories `Forms/Select` e o catálogo `/catalogo/select`.

## Seleção e validação de arquivos — AdsFileUpload (#232)

O componente `AdsFileUpload` recebe `accept` (extensões, MIME e curinga como `image/*`), `maxSizeBytes`, `maxFiles`, `multiple`, `files`/`defaultFiles` e callbacks tipados `onFilesChange(files, reason)` e `onReject(rejections)`. Ele não executa upload HTTP. O `accept` do navegador e a validação adicional em JavaScript são apenas **filtros de experiência**; o backend deve validar conteúdo, tamanho e permissões antes de aceitar arquivos.

A cada escolha, a lista selecionada substitui a anterior; uma escolha inteiramente rejeitada preserva os arquivos anteriores. O seletor é limpo após cada escolha para permitir escolher novamente o mesmo arquivo; cancelar não altera a seleção. O consumidor decide quando desmontar o controle ou limpar `files` ao fechar um diálogo.

```tsx
'use client';

import { useState } from 'react';
import { AdsFileUpload, AdsButton } from '@dvmarques/admin-ds-components';

export function ImportarArquivo() {
	const [files, setFiles] = useState<File[]>([]);
	return (
		<section>
			<AdsFileUpload
				label="Arquivo de dados"
				accept=".csv,application/json"
				maxSizeBytes={2_000_000}
				files={files}
				onFilesChange={setFiles}
				onReject={(rejections) => console.warn('Arquivos rejeitados:', rejections.length)}
			/>
			<AdsButton
				disabled={files.length !== 1}
				onClick={() => {
					/* Envio pelo consumidor */
				}}
			>
				Importar
			</AdsButton>
		</section>
	);
}
```

Para aceitar ou vetar a seleção integral antes de atualizar os arquivos, use `shouldAcceptSelection(selection)`. O tipo público `AdsFileSelection` contém `files` (todos os arquivos na ordem original), `accepted` (os que passaram nos filtros locais) e `rejections` (rejeições tipadas). O componente repassa cópias defensivas aos callbacks: `shouldAcceptSelection` e `onReject` recebem a mesma instância de `rejections` entre si, mas mutações nessa cópia não alteram o estado interno. Retornar `false` mantém a seleção anterior e não chama `onFilesChange`; `onReject` e o feedback local continuam funcionando. Sem veto, a aceitação parcial padrão é preservada. Para rejeições por regra própria, forneça a mensagem pela prop `error`; um veto sem rejeições locais anuncia mensagem padrão ou a de `error` pelo mecanismo acessível existente. O callback é síncrono e não é chamado em cancelamento, remoção ou limpeza.

- **Migração (breaking):** `onValidateSelection` foi removida sem alias; renomeie para `shouldAcceptSelection` com a mesma assinatura `(selection: AdsFileSelection) => boolean | void`. Exemplo mínimo: troque `onValidateSelection={(selection) => selection.rejections.length === 0}` por `shouldAcceptSelection={(selection) => selection.rejections.length === 0}`; `onReject` e o retorno `false` continuam com o mesmo comportamento.

```tsx
<AdsFileUpload
	label="Lote XML"
	accept=".xml,application/xml,text/xml"
	multiple
	maxFiles={3}
	shouldAcceptSelection={({ rejections }) => rejections.length === 0}
/>
```

A extensão explícita `.xml` permite selecionar arquivos XML com MIME vazio, inclusive extensão maiúscula. Um filtro somente MIME continua exigindo um MIME correspondente. Isso não valida o conteúdo XML nem substitui verificações de segurança no servidor.

Para um fluxo modal, componha `AdsDialog` e `AdsButton` na aplicação. Consulte a rota de demonstração `/componentes/arquivos` para um envio simulado sem backend. Drag-and-drop não integra o MVP: o botão nativo acessível é o caminho de seleção obrigatório. O componente deve ser usado em uma fronteira Client Component no App Router; não requer Next.js dentro da biblioteca.

## AdsMultiSelect — seleção múltipla (#143)

Importe `AdsMultiSelect` de `@dvmarques/admin-ds-components` e use `AdsField` para rótulo, ajuda e mensagem de erro. As opções têm `value` (valor enviado ao formulário), `label` e, opcionalmente, `description`/`disabled`. Não repita `value` entre opções.

```tsx
'use client';
import { AdsField, AdsMultiSelect } from '@dvmarques/admin-ds-components';

export function Categorias() {
	return (
		<AdsField label="Categorias" description="Escolha até duas categorias.">
			<AdsMultiSelect
				name="categorias"
				required
				maxSelections={2}
				options={[
					{ value: 'a', label: 'A' },
					{ value: 'b', label: 'B' },
				]}
			/>
		</AdsField>
	);
}
```

Use `defaultValue={['a']}` para estado não controlado ou `value`/`onValueChange` para estado controlado. `name` gera um input hidden por valor: `FormData.getAll('categorias')` recebe a lista de values, nunca o texto pesquisado; `disabled` omite os valores. A validação `required` pertence ao input focável, não aos hidden. Teclado: setas percorrem opções disponíveis, Enter alterna, Escape fecha, Backspace com busca vazia remove a última seleção, Tab segue fluxo nativo. `readOnly` bloqueia mudanças, `maxSelections` impede apenas novas escolhas e `clearable` controla a limpeza. A lista é local e não faz requisições de rede.

## Composição opcional de footer, menus agrupados e temas (#319)

Consulte [o guia de footer, agrupamentos de menu e temas](footer-dropdown-theme-integration.md) para os exemplos completos com `AdsAdminShell.Footer`, `AdsDropdown.Header`/`Divider`, Tab/Shift+Tab em menus portados, tokens, SSR/hidratação e responsabilidades do consumidor. Essas APIs são aditivas e não alteram os valores padrão dos temas.

## Densidade da paginação

Use `density="compact"` em `AdsPagination` quando uma tabela administrativa
compacta precisar de paginação externa menor. O padrão `comfortable` mantém
os alvos originais de 40px. Compact mantém a fonte `text-sm`, usa a altura do
controle pequeno (32px com os tokens padrão) e alvos de pelo menos 24 × 24 CSS px
(WCAG 2.2 AA, 2.5.8). Prefira `comfortable` para interfaces de toque. Links
fornecidos por `renderPageLink` devem aplicar as props recebidas, inclusive
`className`, para manter as dimensões, os nomes acessíveis e o foco. Não é
necessário CSS adicional no consumidor.

## Reset nativo de formulários

Em React 19, use `<button type="reset">` (ou `AdsButton type="reset"`) e `form.reset()` em formulários reais. O reset não cancelado restaura os defaults dos controles não controlados. Para controles controlados, o consumidor decide o novo valor ou seleção em `onReset`; sem alteração da prop, o valor controlado permanece. Cancelar o evento com `preventDefault()` preserva os valores.

- Input, Textarea, Checkbox, Radio, Switch e Select nativo seguem o formulário HTML; Select com placeholder distingue a opção vazia legítima da ausência de seleção.
- OTP, PasswordInput, MaskedInput, Combobox (input/popover), Autocomplete e MultiSelect também reconhecem a associação externa via `form`. O reset limpa rascunhos e estados transitórios sem fabricar eventos de edição. MaskedInput mantém a notificação histórica de valor restaurado no modo não controlado quando o valor muda.
- DatePicker (single/range), TimePicker e FileUpload seguem o formulário ancestral; não oferecem uma prop `form` para associação externa. DatePicker e TimePicker submetem os valores canônicos apenas quando os nomes são fornecidos. FileUpload restaura a lista local `defaultFiles` ou respeita `files`, limpa rejeições e o veto interno e não envia arquivos implicitamente: o consumidor monta sua própria submissão. O reset nativo não chama `onFilesChange`, `onValueChange` nem outros callbacks de edição; quem espelha estado no React deve reconciliar em `onReset` do formulário quando necessário.
- A reconciliação dos controles compostos ocorre após a ação nativa e o encerramento do evento cancelável. Não leia o `FormData` composto de forma síncrona dentro de `onReset` ou imediatamente após `form.reset()`; aguarde a atualização da UI. Erros de negócio, mensagens externas, props controladas e transporte permanecem sob responsabilidade do consumidor.
- Não há reset automático de estados de aplicação fora do formulário. Para reset cancelado, a aplicação também deve evitar alterações de estado no próprio handler.

Exemplo integrado: [matriz de reset no Demo](https://dvmarques.github.io/admin-design-system/reset-form/) e story **Forms/Form controls → Native Reset**.

## Página de detalhe: AdsDescriptionList e AdsTimeline

Para ver um registro, componha `AdsDescriptionList`/`AdsDescriptionItem` (pares
rótulo/valor com semântica `dl`/`dt`/`dd`, `columns` de 1 a 3 em telas largas,
`fullWidth`, descrição auxiliar, ações por item e `emptyValue` para valor ausente) com
`AdsTimeline`/`AdsTimelineItem` (atividade/auditoria como lista ordenada, com avatar do
ator, badge, carimbo `timestamp` + `dateTime` semântico e ações por evento). Os dois
aceitam `density` (`comfortable`/`compact`); sem a prop, herdam `data-density` do
ancestral mais próximo (um escopo `comfortable` dentro de um `compact` volta ao
espaçamento confortável), e a prop local vence a herança. São Server Components:
formatação de datas e textos são da aplicação, e não há labels novos no
`AdsProvider`. Dê nome acessível às listas com `aria-label` ou `aria-labelledby`.
O carimbo localizado (`timestamp`) só vira `time` semântico com `dateTime` (valor de
máquina, por exemplo ISO 8601) informado junto; sem `dateTime`, é texto comum, para
nunca gerar valor de máquina inválido.

```tsx
import {
	AdsBadge,
	AdsDescriptionItem,
	AdsDescriptionList,
	AdsTimeline,
	AdsTimelineItem,
} from '@dvmarques/admin-ds-components';

<AdsDescriptionList aria-label="Dados do cliente" columns={2}>
	<AdsDescriptionItem label="Nome">Cliente Exemplo</AdsDescriptionItem>
	<AdsDescriptionItem label="Status">
		<AdsBadge variant="success">Ativo</AdsBadge>
	</AdsDescriptionItem>
	<AdsDescriptionItem label="Telefone" />
</AdsDescriptionList>
<AdsTimeline aria-label="Histórico do registro">
	<AdsTimelineItem
		actor={{ name: 'Maria Silva' }}
		dateTime="2027-01-02T09:41:00-03:00"
		timestamp="02/01/2027 às 09:41"
		title="alterou o status"
	/>
	<AdsTimelineItem title="Registro criado" tone="primary" />
</AdsTimeline>;
```
