'use client';

import { AdsAdminShell } from '@dvmarques/admin-ds-admin';
import { AdsBreadcrumb, AdsButton } from '@dvmarques/admin-ds-components';
import Link from 'next/link';
import { useState } from 'react';

interface BreadcrumbPreviewProps {
	layout: 'standard' | 'sidebar-header';
	theme: 'light' | 'dark';
	detail: boolean;
	dynamic?: boolean;
	accentDemo?: boolean;
}

export function BreadcrumbPreview({
	layout,
	theme,
	detail,
	dynamic,
	accentDemo,
}: BreadcrumbPreviewProps) {
	const [visible, setVisible] = useState(false);
	const [accent, setAccent] = useState(false);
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
				...(detail ? [{ label: 'Histórico de movimentações da conta' }, { label: title }] : []),
			]}
		/>
	);

	return (
		<AdsAdminShell layout={layout}>
			<AdsAdminShell.Header
				topAccent={accent ? { color: 'rgb(200, 50, 100)' } : undefined}
			>
				<AdsAdminShell.NavigationTrigger />
				{layout === 'standard' ? <AdsAdminShell.SidebarToggle /> : null}
				<span>Admin DS</span>
				{accentDemo ? (
					<AdsButton onClick={() => setAccent((value) => !value)}>Alternar faixa</AdsButton>
				) : null}
				{dynamic ? (
					<AdsButton onClick={() => setVisible((value) => !value)}>Alternar breadcrumb</AdsButton>
				) : null}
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
				<AdsAdminShell.Main breadcrumb={!dynamic || visible ? breadcrumb : undefined}>
					<h1>{title}</h1>
					{dynamic ? <DynamicContent /> : null}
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

function DynamicContent() {
	const [count, setCount] = useState(0);
	return <AdsButton onClick={() => setCount((value) => value + 1)}>Contagem: {count}</AdsButton>;
}
