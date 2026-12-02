'use client';

import { AdsAdminShell } from '@dvmarques/admin-ds-admin';
import { AdsBreadcrumb, AdsButton } from '@dvmarques/admin-ds-components';
import Link from 'next/link';

interface BreadcrumbPreviewProps {
	layout: 'standard' | 'sidebar-header';
	theme: 'light' | 'dark';
	detail: boolean;
}

export function BreadcrumbPreview({ layout, theme, detail }: BreadcrumbPreviewProps) {
	const route = `?breadcrumb=${layout}&theme=${theme}`;
	const title = detail ? 'Detalhe do cliente' : 'Clientes';
	const breadcrumb = (
		<AdsBreadcrumb
			aria-label="Trilha de navegação"
			items={[
				{
					label: 'Clientes',
					renderLink: (props) => <Link {...props} href={route} />,
					current: !detail,
				},
				...(detail
					? [{ label: 'Histórico de movimentações da conta' }, { label: title }]
					: []),
			]}
		/>
	);

	return (
		<AdsAdminShell layout={layout}>
			<AdsAdminShell.Header>
				<AdsAdminShell.NavigationTrigger />
				{layout === 'standard' ? <AdsAdminShell.SidebarToggle /> : null}
				<span>Admin DS</span>
			</AdsAdminShell.Header>
			<AdsAdminShell.Body>
				<AdsAdminShell.Sidebar
					header={
						layout === 'sidebar-header' ? (
							<>
								<span>Admin DS</span>
								<AdsAdminShell.SidebarToggle />
							</>
						) : undefined
					}
					label="Navegação do exemplo"
				>
					<AdsAdminShell.Navigation>
						<AdsAdminShell.NavigationItem>
							<Link href={route}>Lista de clientes</Link>
						</AdsAdminShell.NavigationItem>
					</AdsAdminShell.Navigation>
				</AdsAdminShell.Sidebar>
				<AdsAdminShell.Main breadcrumb={breadcrumb}>
					<h1>{title}</h1>
					{detail ? null : <Link href={`${route}&detail=1`}>Abrir detalhe</Link>}
					{Array.from({ length: 50 }, (_, index) => (
						<p key={index}>
							<AdsButton variant="secondary">Registro {index + 1}</AdsButton>
						</p>
					))}
				</AdsAdminShell.Main>
			</AdsAdminShell.Body>
			<AdsAdminShell.Footer start="Admin DS" end="Exemplo de breadcrumb" />
		</AdsAdminShell>
	);
}
