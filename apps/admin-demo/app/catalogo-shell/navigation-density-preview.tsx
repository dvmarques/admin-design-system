'use client';

import { AdsAdminShell } from '@dvmarques/admin-ds-admin';
import { AdsButton, AdsIcon } from '@dvmarques/admin-ds-components';
import { useState } from 'react';

export function NavigationDensityPreview({ layout }: { layout: 'standard' | 'sidebar-header' }) {
	const [groupActive, setGroupActive] = useState(true);

	return (
		<AdsAdminShell
			layout={layout}
			defaultCollapsed
			style={{ '--ads-admin-shell-sidebar-width-collapsed': '6rem' } as React.CSSProperties}
		>
			<AdsAdminShell.Header>
				<AdsAdminShell.NavigationTrigger />
				<AdsAdminShell.SidebarToggle />
				<span>Admin DS</span>
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar label="Navegação de densidade">
					<AdsAdminShell.Navigation collapsedDensity="compact">
						<ul className="demo-shell-nav-list">
							<AdsAdminShell.NavigationItem>
								<a href="#content" aria-current={groupActive ? undefined : 'page'}>
									<span aria-hidden="true" className="ads-sidebar-icon">
										<AdsIcon name="info" />
									</span>
									<span className="ads-admin-shell-sidebar-label">Visão geral</span>
								</a>
							</AdsAdminShell.NavigationItem>
						</ul>
						<AdsAdminShell.NavigationGroup
							label="Formulários"
							active={groupActive}
							icon={<AdsIcon name="calendar" />}
							open
						>
							<AdsAdminShell.NavigationItem>
								<a href="#content" aria-current={groupActive ? 'page' : undefined}>
									Entrada
								</a>
							</AdsAdminShell.NavigationItem>
						</AdsAdminShell.NavigationGroup>
						<AdsAdminShell.NavigationGroup label="Dados" icon={<AdsIcon name="search" />}>
							<AdsAdminShell.NavigationItem>
								<a href="#content">Consulta</a>
							</AdsAdminShell.NavigationItem>
						</AdsAdminShell.NavigationGroup>
					</AdsAdminShell.Navigation>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main id="content">
					<h1>Densidade da navegação</h1>
					<AdsButton onClick={() => setGroupActive((active) => !active)}>
						Alternar destino ativo
					</AdsButton>
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
		</AdsAdminShell>
	);
}
