'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { BreadcrumbPreview } from './breadcrumb-preview';
import { AdminShellDemo } from '../catalogo/catalog-demos';
import { NavigationDensityPreview } from './navigation-density-preview';

/** Documento próprio evita main/header aninhados no shell do catálogo. */
function ShellPreview() {
	const searchParams = useSearchParams();
	const breadcrumbLayout = searchParams.get('breadcrumb');
	const density = searchParams.get('density');
	const theme = searchParams.get('theme') === 'dark' ? 'dark' : 'light';
	useEffect(() => {
		document.documentElement.dataset.theme = theme;
	}, [theme]);
	if (breadcrumbLayout === 'standard' || breadcrumbLayout === 'sidebar-header') {
		return (
			<BreadcrumbPreview
				accentDemo={searchParams.get('accent') === '1'}
				detail={searchParams.get('detail') === '1'}
				dynamic={searchParams.get('dynamic') === '1'}
				layout={breadcrumbLayout}
				theme={theme}
			/>
		);
	}
	return density === 'standard' || density === 'sidebar-header' ? (
		<NavigationDensityPreview layout={density} />
	) : (
		<AdminShellDemo />
	);
}

export default function ShellPreviewPage() {
	return (
		<Suspense fallback={<AdminShellDemo />}>
			<ShellPreview />
		</Suspense>
	);
}
