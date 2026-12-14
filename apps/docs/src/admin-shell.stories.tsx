import type { Meta, StoryObj } from '@storybook/react-vite';
import {
	AdsAdminShell,
	AdsOrganizationSwitcher,
	useAdsAdminShell,
} from '@dvmarques/admin-ds-admin';
import {
	AdsBadge,
	AdsBreadcrumb,
	AdsButton,
	AdsCard,
	AdsIcon,
	AdsTypography,
	ThemeToggle,
} from '@dvmarques/admin-ds-components';
import { useState, type CSSProperties, type ReactNode } from 'react';

const meta: Meta<typeof AdsAdminShell> = {
	title: 'Layout/Admin Shell',
	component: AdsAdminShell,
	tags: ['autodocs'],
	argTypes: {
		layout: {
			description:
				'standard preserva o layout normal; sidebar-header alinha o topo da Sidebar ao Header.',
			options: ['standard', 'sidebar-header'],
			control: 'select',
			table: {
				type: { summary: "'standard' | 'sidebar-header'" },
				defaultValue: { summary: 'standard' },
			},
		},
		collapsed: {
			description:
				'Estado controlado de recolhimento da navegação desktop; não abre nem fecha o drawer móvel.',
			table: { type: { summary: 'boolean' }, defaultValue: { summary: 'uncontrolled' } },
		},
		defaultCollapsed: {
			description: 'Valor inicial de recolhimento desktop na variante não controlada.',
			table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		mobileOpen: {
			description: 'Estado controlado de abertura do drawer no mobile, independente de collapsed.',
			table: { type: { summary: 'boolean' }, defaultValue: { summary: 'uncontrolled' } },
		},
		defaultMobileOpen: {
			description: 'Valor inicial da abertura do drawer móvel na variante não controlada.',
			table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
	},
	parameters: {
		layout: 'fullscreen',
		docs: {
			description: {
				component:
					'Estrutura administrativa com header, sidebar e conteúdo principal. A sidebar persistente (desktop) e o drawer (mobile) nunca são montados ao mesmo tempo. `collapsed` afeta somente a sidebar desktop; `mobileOpen` é um estado separado. Ambos aceitam modo controlado e não controlado. A persistência de preferências pertence à aplicação consumidora. **Composição pública:** AdsAdminShell.Header e .Body definem a estrutura; .Sidebar e .Main definem as regiões; .NavigationTrigger controla o drawer mobile; .SidebarToggle alterna a largura desktop. .Navigation, .NavigationSection, .NavigationGroup e .NavigationItem compõem o menu acessível com contexto do shell. A propriedade opcional Sidebar.header permite o branding alinhado em layout=sidebar-header. O hook useAdsAdminShell lê o contexto, e não deve ser usado fora de AdsAdminShell. As partes aninhadas não são inferidas individualmente pelo docgen: consulte as stories de navegação hierárquica, menu móvel e rolagem independente e os contratos de types em packages/admin/src/admin-shell.tsx e sidebar-navigation.tsx. As ações por teclado mantêm foco e rótulos ARIA.',
			},
		},
	},
};
export default meta;
type Story = StoryObj<typeof meta>;

const items = ['Visão geral', 'Clientes', 'Assinaturas', 'Relatórios', 'Configurações'];

/** Conteúdo completo, igual no desktop expandido e no drawer mobile. */
function Navigation() {
	return (
		<ul className="m-0 grid list-none gap-1 p-0">
			{items.map((item, index) => (
				<li key={item}>
					<a
						aria-current={index === 0 ? 'page' : undefined}
						className="block rounded-md px-3 py-2 text-sm text-text hover:bg-surface-hover aria-[current=page]:bg-surface-selected aria-[current=page]:font-medium"
						href={`#${index}`}
					>
						{item}
					</a>
				</li>
			))}
		</ul>
	);
}

/**
 * Adaptação explícita do consumidor ao estado recolhido do desktop. O shell expõe o estado, mas
 * não converte o conteúdo automaticamente; no drawer mobile a navegação segue completa por padrão.
 */
function AdaptiveNavigation() {
	const { collapsed, isDesktop } = useAdsAdminShell();
	const compact = collapsed && isDesktop;
	return (
		<ul className="m-0 grid list-none gap-1 p-0">
			{items.map((item, index) => (
				<li key={item}>
					<a
						aria-current={index === 0 ? 'page' : undefined}
						aria-label={compact ? item : undefined}
						className="block rounded-md px-3 py-2 text-sm text-text hover:bg-surface-hover aria-[current=page]:bg-surface-selected aria-[current=page]:font-medium"
						href={`#${index}`}
						title={compact ? item : undefined}
					>
						{compact ? item.charAt(0) : item}
					</a>
				</li>
			))}
		</ul>
	);
}

function PageContent() {
	return (
		<div className="mx-auto grid max-w-5xl gap-6">
			<div>
				<AdsTypography as="h1" variant="heading2">
					Visão geral
				</AdsTypography>
				<AdsTypography variant="muted">
					Estrutura administrativa reutilizável do Admin Design System.
				</AdsTypography>
			</div>
			<div className="grid gap-4 md:grid-cols-3">
				{['Clientes', 'Assinaturas', 'Receita'].map((label) => (
					<AdsCard key={label}>
						<AdsTypography variant="muted">{label}</AdsTypography>
						<AdsTypography as="p" variant="heading3">
							—
						</AdsTypography>
					</AdsCard>
				))}
			</div>
		</div>
	);
}

/** Branding, ações e controle de tema compostos pela aplicação, sem props de domínio no shell. */
function HeaderContent() {
	return (
		<>
			<AdsAdminShell.NavigationTrigger />
			<AdsAdminShell.SidebarToggle />
			<AdsTypography as="strong" variant="heading4">
				Admin Demo
			</AdsTypography>
			<div className="ml-auto flex flex-wrap items-center gap-2">
				<AdsBadge>Produção</AdsBadge>
				<ThemeToggle />
				<AdsButton size="sm" variant="secondary">
					Conta
				</AdsButton>
			</div>
		</>
	);
}

function ShellExample({
	breadcrumb,
	...props
}: Omit<React.ComponentProps<typeof AdsAdminShell>, 'children'> & { breadcrumb?: ReactNode }) {
	return (
		<AdsAdminShell {...props}>
			<AdsAdminShell.Header>
				<HeaderContent />
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar mobileTitle="Menu">
					<Navigation />
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main breadcrumb={breadcrumb}>
					<PageContent />
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}

export const Default: Story = {
	render: () => <ShellExample />,
};

export const HierarchicalNavigation: Story = {
	name: 'Navegação com seções, grupos e itens',
	render: () => (
		<AdsAdminShell>
			<AdsAdminShell.Header>
				<HeaderContent />
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar mobileTitle="Menu">
					<AdsAdminShell.Navigation>
						<AdsAdminShell.NavigationSection label="Componentes">
							<AdsAdminShell.NavigationGroup label="Básicos" icon={<AdsIcon name="plus" />} open>
								<AdsAdminShell.NavigationItem>
									<a href="#button" aria-current="page">
										Button
									</a>
								</AdsAdminShell.NavigationItem>
								<AdsAdminShell.NavigationItem>
									<a href="#badge">Badge</a>
								</AdsAdminShell.NavigationItem>
							</AdsAdminShell.NavigationGroup>
							<AdsAdminShell.NavigationGroup label="Formulários" icon={<AdsIcon name="calendar" />}>
								<AdsAdminShell.NavigationItem>
									<a href="#input">Input</a>
								</AdsAdminShell.NavigationItem>
							</AdsAdminShell.NavigationGroup>
						</AdsAdminShell.NavigationSection>
					</AdsAdminShell.Navigation>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>
					<PageContent />
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	),
};

/** Desktop: header e sidebar ficam fixos; sidebar e conteúdo rolam de forma independente. */
export const LongPageIndependentScroll: Story = {
	name: 'Página longa com rolagem independente',
	render: () => (
		<AdsAdminShell>
			<AdsAdminShell.Header>
				<HeaderContent />
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar mobileTitle="Menu">
					<AdsAdminShell.Navigation>
						<AdsAdminShell.NavigationSection label="Páginas">
							{Array.from({ length: 40 }, (_, index) => (
								<AdsAdminShell.NavigationItem key={index}>
									<a href={`#pagina-${index + 1}`}>Página {index + 1}</a>
								</AdsAdminShell.NavigationItem>
							))}
						</AdsAdminShell.NavigationSection>
					</AdsAdminShell.Navigation>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>
					{Array.from({ length: 12 }, (_, index) => (
						<PageContent key={index} />
					))}
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	),
	parameters: { layout: 'fullscreen' },
};

export const DesktopCollapsed: Story = {
	name: 'Desktop recolhido (não controlado)',
	render: () => (
		<AdsAdminShell defaultCollapsed>
			<AdsAdminShell.Header>
				<HeaderContent />
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar mobileTitle="Menu">
					<AdaptiveNavigation />
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>
					<PageContent />
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	),
};

/** Estado controlado e persistência externa: o shell nunca persiste a preferência. */
function ControlledShell() {
	const [collapsed, setCollapsed] = useState(() => {
		try {
			return window.localStorage.getItem('ads-demo-sidebar-collapsed') === 'true';
		} catch {
			return false;
		}
	});
	const [mobileOpen, setMobileOpen] = useState(false);
	return (
		<AdsAdminShell
			collapsed={collapsed}
			mobileOpen={mobileOpen}
			onCollapsedChange={(next) => {
				setCollapsed(next);
				try {
					window.localStorage.setItem('ads-demo-sidebar-collapsed', String(next));
				} catch {
					// A persistência é responsabilidade da aplicação e pode estar indisponível.
				}
			}}
			onMobileOpenChange={setMobileOpen}
		>
			<AdsAdminShell.Header>
				<HeaderContent />
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar mobileTitle="Menu">
					<AdaptiveNavigation />
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>
					<PageContent />
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}

export const Controlled: Story = {
	name: 'Estado controlado com persistência externa',
	render: () => <ControlledShell />,
};

export const MobileClosed: Story = {
	name: 'Mobile fechado',
	render: () => <ShellExample />,
	globals: { viewport: { value: 'mobile1', isRotated: false } },
};

export const MobileOpen: Story = {
	name: 'Mobile aberto',
	render: () => <ShellExample defaultMobileOpen />,
	globals: { viewport: { value: 'mobile1', isRotated: false } },
};

/** O consumidor posiciona e customiza o trigger; o shell coordena estado e ARIA. */
export const CustomTrigger: Story = {
	name: 'Trigger móvel customizado',
	render: () => (
		<AdsAdminShell>
			<AdsAdminShell.Header>
				<AdsTypography as="strong" variant="heading4">
					Admin Demo
				</AdsTypography>
				<AdsAdminShell.NavigationTrigger className="ml-auto" label="Abrir menu principal" />
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar mobileTitle="Menu">
					<Navigation />
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>
					<PageContent />
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	),
	globals: { viewport: { value: 'mobile1', isRotated: false } },
};

export const TokenCustomization: Story = {
	name: 'Customização por tokens',
	render: () => (
		<div
			style={
				{
					'--ads-color-background': 'var(--ads-color-surface)',
					'--ads-admin-shell-sidebar-width': '20rem',
				} as CSSProperties
			}
		>
			<ShellExample />
		</div>
	),
};

function SidebarBrand() {
	const { collapsed, isDesktop } = useAdsAdminShell();
	return (
		<>
			<div
				style={{
					display: 'flex',
					gap: 'var(--ads-spacing-2)',
					alignItems: 'center',
					minWidth: 0,
					flex: 1,
					marginInlineStart:
						isDesktop && !collapsed
							? 'calc((var(--ads-admin-shell-sidebar-width-collapsed) - 1px - 30px) / 2 - var(--ads-spacing-4))'
							: 0,
				}}
			>
				<img src="./admin-ds-favicon.svg" width={30} height={30} alt="" />
				<strong className="ads-admin-shell-sidebar-label" style={{ overflowWrap: 'anywhere' }}>
					Admin DS
				</strong>
			</div>
			<AdsAdminShell.SidebarToggle
				title={collapsed && isDesktop ? 'Expandir barra lateral' : 'Recolher barra lateral'}
			/>
		</>
	);
}
function SidebarBrandShell({
	organization = false,
	collapsed = false,
	long = false,
}: {
	organization?: boolean;
	collapsed?: boolean;
	long?: boolean;
}) {
	return (
		<AdsAdminShell layout="sidebar-header" defaultCollapsed={collapsed}>
			<AdsAdminShell.Header>
				<AdsAdminShell.NavigationTrigger />
				<div className="ml-auto">
					<ThemeToggle />
				</div>
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar header={<SidebarBrand />}>
					{organization && (
						<AdsOrganizationSwitcher
							organizations={[
								{
									id: 'demo',
									name: 'Organização de demonstração',
									initials: 'OD',
									avatarTone: 'primary',
								},
							]}
							value="demo"
						/>
					)}
					<AdsAdminShell.Navigation>
						<AdsAdminShell.NavigationItem>
							<a href="#overview" aria-current="page">
								<span aria-hidden="true" className="ads-sidebar-icon">
									Vg
								</span>
								<span className="ads-admin-shell-sidebar-label">Visão geral</span>
							</a>
						</AdsAdminShell.NavigationItem>
						<AdsAdminShell.NavigationItem>
							<a href="#catalog">
								<span aria-hidden="true" className="ads-sidebar-icon">
									<AdsIcon name="search" />
								</span>
								<span className="ads-admin-shell-sidebar-label">Catálogo</span>
							</a>
						</AdsAdminShell.NavigationItem>
						{long &&
							Array.from({ length: 30 }, (_, index) => (
								<AdsAdminShell.NavigationItem key={index}>
									<a href={`#section-${index}`}>
										<span aria-hidden="true" className="ads-sidebar-icon">
											<AdsIcon name="search" />
										</span>
										<span className="ads-admin-shell-sidebar-label">Seção {index + 1}</span>
									</a>
								</AdsAdminShell.NavigationItem>
							))}
					</AdsAdminShell.Navigation>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>
					<PageContent />
					{long &&
						Array.from({ length: 30 }, (_, index) => (
							<p id={`section-${index}`} key={index}>
								Conteúdo da seção {index + 1}
							</p>
						))}
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}
export const SidebarBranding: Story = {
	parameters: {
		docs: {
			description: {
				story:
					'No desktop, a coluna de ícones mantém sua posição horizontal ao recolher ou expandir, centralizada no destaque selecionado da barra compacta mesmo com scrollbar nativa. O avatar da organização compartilha essa coluna.',
			},
		},
	},
	name: 'Marca na sidebar, sem organização',
	render: () => <SidebarBrandShell />,
};
export const SidebarBrandingWithOrganization: Story = {
	name: 'Marca na sidebar, com organização',
	render: () => <SidebarBrandShell organization />,
};
export const SidebarBrandingCollapsed: Story = {
	name: 'Marca na sidebar recolhida',
	render: () => <SidebarBrandShell organization collapsed />,
};

/**
 * Identidade alternativa do consumidor, não um novo padrão do design system.
 * As variáveis aqui afetam apenas o shell e deixam superfícies e campos globais intactos.
 */
function ScopedShellColorExample({ theme }: { theme: 'light' | 'dark' }) {
	const light = theme === 'light';
	return (
		<div
			data-theme={theme}
			style={
				{
					'--ads-sidebar-background': light ? '#eaf2ff' : '#223344',
					'--ads-sidebar-header-background': light ? '#dbeafe' : '#2b4058',
					'--ads-sidebar-text': light ? '#0f172a' : '#f8fafc',
					'--ads-sidebar-text-muted': light ? '#334155' : '#e2e8f0',
					'--ads-sidebar-hover-background': light ? '#dbeafe' : '#354b65',
					'--ads-sidebar-active-background': light ? '#bfdbfe' : '#435b79',
					'--ads-sidebar-active-text': light ? '#0f172a' : '#f8fafc',
					'--ads-header-background': light ? '#f8fafc' : '#192c46',
					'--ads-header-text': light ? '#0f172a' : '#f8fafc',
				} as CSSProperties
			}
		>
			<SidebarBrandShell />
		</div>
	);
}

export const SidebarColorsLight: Story = {
	name: 'Tokens isolados de sidebar e header — claro',
	render: () => <ScopedShellColorExample theme="light" />,
	parameters: {
		docs: {
			description: {
				story:
					'Exemplo opcional, não representa o default. Tokens específicos usam fallback automático para a cor global quando ausentes; confira docs/integration.md para a lista completa.',
			},
		},
	},
};

export const SidebarColorsDark: Story = {
	name: 'Tokens isolados de sidebar e header — escuro',
	render: () => <ScopedShellColorExample theme="dark" />,
};

export const ScrollbarCustomization: Story = {
	name: 'Sidebar escura no tema claro e barras personalizadas',
	render: () => (
		<div
			data-theme="light"
			style={
				{
					'--ads-sidebar-background': '#223344',
					'--ads-sidebar-text': '#f8fafc',
					'--ads-sidebar-text-muted': '#e2e8f0',
					'--ads-sidebar-toggle-background': '#223344',
					'--ads-sidebar-toggle-text': '#f8fafc',
					'--ads-sidebar-toggle-hover-background': '#354b65',
					'--ads-sidebar-scrollbar-color': '#a0aec0 #223344',
					'--ads-admin-shell-main-scrollbar-color': '#64748b #f8fafc',
				} as CSSProperties
			}
		>
			<SidebarBrandShell long />
		</div>
	),
};

/** Footer lives outside the scrolling main; consumers can switch it on or off. */
export const OptionalFooter: Story = {
	name: 'Footer opcional e conteúdo longo',
	render: () => {
		const [showFooter, setShowFooter] = useState(true);
		const [longContent, setLongContent] = useState(false);
		const [customSidebar, setCustomSidebar] = useState(false);
		return (
			<div className="ads-layout-stack">
				<div className="ads-layout-cluster">
					<AdsButton onClick={() => setShowFooter((v) => !v)}>
						{showFooter ? 'Sem footer' : 'Com footer'}
					</AdsButton>
					<AdsButton variant="secondary" onClick={() => setLongContent((v) => !v)}>
						{longContent ? 'Conteúdo curto' : 'Conteúdo extenso'}
					</AdsButton>
					<AdsButton variant="secondary" onClick={() => setCustomSidebar((v) => !v)}>
						{customSidebar ? 'Cor do tema' : 'Cor personalizada'}
					</AdsButton>
				</div>
				<AdsAdminShell
					layout="sidebar-header"
					style={
						customSidebar
							? ({
									'--ads-sidebar-background': '#eaf2ff',
									'--ads-sidebar-text': '#0f172a',
								} as CSSProperties)
							: undefined
					}
				>
					<AdsAdminShell.Header>
						<AdsAdminShell.NavigationTrigger />
						Admin
					</AdsAdminShell.Header>
					<AdsAdminShell.Body>
						<AdsAdminShell.Sidebar header={<AdsAdminShell.SidebarToggle />}>
							<a href="#footer-story-main">Navegação</a>
						</AdsAdminShell.Sidebar>
						<AdsAdminShell.Main id="footer-story-main">
							<h1>Composição com footer</h1>
							{longContent ? (
								Array.from({ length: 20 }, (_, i) => (
									<p key={i}>Parágrafo {i + 1} na região rolável.</p>
								))
							) : (
								<p>Conteúdo curto mantém o footer ao final do shell.</p>
							)}
						</AdsAdminShell.Main>
					</AdsAdminShell.Body>
					{showFooter ? (
						<AdsAdminShell.Footer
							start="Exemplo genérico · 2026"
							end={<a href="#footer-story-main">Informações de uso</a>}
						/>
					) : null}
				</AdsAdminShell>
			</div>
		);
	},
};

export const CompactActiveGroup: Story = {
	name: 'Sidebar recolhida compacta com grupo ativo',
	render: () => (
		<AdsAdminShell defaultCollapsed layout="sidebar-header">
			<AdsAdminShell.Header>
				<HeaderContent />
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar mobileTitle="Menu">
					<AdsAdminShell.Navigation collapsedDensity="compact">
						<AdsAdminShell.NavigationGroup label="Básicos" active icon={<AdsIcon name="plus" />}>
							<AdsAdminShell.NavigationItem>
								<a href="#button" aria-current="page">
									Button
								</a>
							</AdsAdminShell.NavigationItem>
						</AdsAdminShell.NavigationGroup>
						<AdsAdminShell.NavigationGroup label="Formulários" icon={<AdsIcon name="calendar" />}>
							<AdsAdminShell.NavigationItem>
								<a href="#input">Input</a>
							</AdsAdminShell.NavigationItem>
						</AdsAdminShell.NavigationGroup>
					</AdsAdminShell.Navigation>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>
					<PageContent />
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	),
};

const longBreadcrumb = (
	<AdsBreadcrumb
		aria-label="Trilha de navegação"
		items={[
			{ label: 'Início', href: '#inicio' },
			{ label: 'Administração', href: '#administracao' },
			{ label: 'Clientes e assinaturas' },
			{ label: 'Histórico de movimentações e configurações da conta' },
		]}
	/>
);

export const PersistentBreadcrumb: Story = {
	name: 'Breadcrumb persistente',
	render: () => <ShellExample breadcrumb={longBreadcrumb} />,
};

export const BrandedBreadcrumbCollapsed: Story = {
	name: 'Breadcrumb com sidebar-header recolhida',
	render: () => (
		<ShellExample breadcrumb={longBreadcrumb} defaultCollapsed layout="sidebar-header" />
	),
};

export const MobileBreadcrumb: Story = {
	name: 'Breadcrumb mobile com trilha longa',
	render: () => <ShellExample breadcrumb={longBreadcrumb} />,
	globals: { viewport: { value: 'mobile1', isRotated: false } },
};

function DynamicBreadcrumbContent() {
	const [count, setCount] = useState(0);
	return <AdsButton onClick={() => setCount((value) => value + 1)}>Contagem: {count}</AdsButton>;
}

function DynamicBreadcrumbExample() {
	const [visible, setVisible] = useState(false);
	return (
		<AdsAdminShell>
			<AdsAdminShell.Header>
				<AdsButton onClick={() => setVisible((value) => !value)}>Alternar breadcrumb</AdsButton>
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Main breadcrumb={visible ? longBreadcrumb : undefined}>
					<h1>Conteúdo com estado local</h1>
					<DynamicBreadcrumbContent />
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}

export const DynamicBreadcrumb: Story = {
	name: 'Breadcrumb dinâmico preserva estado',
	render: () => <DynamicBreadcrumbExample />,
};

function TopAccentExample({ theme }: { theme: 'light' | 'dark' }) {
	const [enabled, setEnabled] = useState(true);
	return (
		<div data-theme={theme}>
			<AdsAdminShell>
				<AdsAdminShell.Header
					topAccent={enabled ? { color: 'var(--ads-color-primary)' } : undefined}
				>
					<HeaderContent />
					<AdsButton onClick={() => setEnabled((value) => !value)}>
						{enabled ? 'Remover faixa' : 'Exibir faixa'}
					</AdsButton>
				</AdsAdminShell.Header>
				<AdsAdminShell.Body>
					<AdsAdminShell.Sidebar mobileTitle="Menu">
						<Navigation />
					</AdsAdminShell.Sidebar>
					<AdsAdminShell.Main>
						<PageContent />
					</AdsAdminShell.Main>
				</AdsAdminShell.Body>
			</AdsAdminShell>
		</div>
	);
}

export const HeaderTopAccentLight: Story = {
	name: 'Faixa decorativa do header — claro',
	render: () => <TopAccentExample theme="light" />,
};

export const HeaderTopAccentDark: Story = {
	name: 'Faixa decorativa do header — escuro',
	render: () => <TopAccentExample theme="dark" />,
};
