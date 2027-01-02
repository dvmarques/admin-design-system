'use client';

import { AdsAdminShell, type AdsCommandPaletteGroup } from '@dvmarques/admin-ds-admin';
import { AdsIcon } from '@dvmarques/admin-ds-components';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { DemoBrand } from './demo-brand';
import { DemoFooter } from './demo-footer';
import { DemoNavigation, demoNavigationGroups, demoNavigationItems } from './demo-navigation';
import { DemoAccountMenu, DemoNotifications, DemoOrganizationSwitcher } from './header-controls';
import { RouteChangeHandler } from './route-change-handler';
import { ThemeControl } from './theme-control';
import type { ThemePreference } from '../lib/theme';

/**
 * Shell do demo com a paleta de comandos ativa (Ctrl+K): os grupos vêm da mesma navegação
 * estruturada da sidebar e a seleção navega pelo roteador do Next.
 */
export function DemoShell({
	children,
	preference,
}: {
	children: ReactNode;
	preference: ThemePreference;
}) {
	const router = useRouter();
	const groups: AdsCommandPaletteGroup[] = [
		{
			label: 'Navegação',
			items: demoNavigationItems.slice(0, 2).map((item) => ({
				id: item.href,
				label: item.label,
				href: item.href,
				icon:
					typeof item.icon === 'string' ? (
						<AdsIcon name={item.icon} />
					) : item.icon ? (
						<span className="demo-nav-monogram">{item.icon.initials}</span>
					) : undefined,
			})),
		},
		...demoNavigationGroups.map((group) => ({
			label: group.label,
			items: group.items.map((item) => ({ id: item.href, label: item.label, href: item.href })),
		})),
	];
	return (
		<AdsAdminShell
			className="demo-admin-shell"
			commandPalette={{
				actions: [
					{ id: 'acao-novo-cliente', label: 'Novo cliente', href: '/clientes/novo' },
					{ id: 'acao-catalogo', label: 'Abrir catálogo', href: '/catalogo' },
				],
				groups,
				onSelect: (item) => {
					if (item.href) router.push(item.href);
				},
			}}
			layout="sidebar-header"
		>
			<RouteChangeHandler />

			<AdsAdminShell.Header>
				<AdsAdminShell.NavigationTrigger />
				<div className="demo-mobile-brand">
					<DemoBrand compact />
				</div>
				<div className="demo-header-tools">
					<ThemeControl initialPreference={preference} />
					<DemoNotifications />
					<DemoAccountMenu />
				</div>
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar
					header={
						<>
							<DemoBrand />
							<AdsAdminShell.SidebarToggle />
						</>
					}
					label="Navegação do demo"
				>
					<DemoOrganizationSwitcher />
					<DemoNavigation />
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main>{children}</AdsAdminShell.Main>
			</AdsAdminShell.Body>
			<DemoFooter />
		</AdsAdminShell>
	);
}
