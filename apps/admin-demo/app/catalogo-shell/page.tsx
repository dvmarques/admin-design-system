'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BreadcrumbPreview } from './breadcrumb-preview';
import { AdminShellDemo } from '../catalogo/catalog-demos';
import { NavigationDensityPreview } from './navigation-density-preview';

/** Documento próprio evita main/header aninhados no shell do catálogo. */
function ShellPreview() {
	const searchParams = useSearchParams();
	const breadcrumbLayout = searchParams.get('breadcrumb');
	const [layout, setLayout] = useState<'standard' | 'sidebar-header'>();
	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		document.documentElement.dataset.theme = params.get('theme') === 'dark' ? 'dark' : 'light';
		const density = params.get('density');
		if (density === 'standard' || density === 'sidebar-header') setLayout(density);
	}, []);
	if (breadcrumbLayout === 'standard' || breadcrumbLayout === 'sidebar-header') {
		return (
			<BreadcrumbPreview
				detail={searchParams.get('detail') === '1'}
				layout={breadcrumbLayout}
				theme={searchParams.get('theme') === 'dark' ? 'dark' : 'light'}
			/>
		);
	}
	return layout ? <NavigationDensityPreview layout={layout} /> : <AdminShellDemo />;
}

export default function ShellPreviewPage() {
	return (
		<Suspense fallback={<AdminShellDemo />}>
			<ShellPreview />
		</Suspense>
	);
}
