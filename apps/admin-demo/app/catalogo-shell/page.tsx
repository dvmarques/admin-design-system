'use client';

import { useEffect, useState } from 'react';
import { AdminShellDemo } from '../catalogo/catalog-demos';
import { NavigationDensityPreview } from './navigation-density-preview';

/** Documento próprio evita main/header aninhados no shell do catálogo. */
export default function ShellPreviewPage() {
	const [layout, setLayout] = useState<'standard' | 'sidebar-header'>();
	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		document.documentElement.dataset.theme = params.get('theme') === 'dark' ? 'dark' : 'light';
		const density = params.get('density');
		if (density === 'standard' || density === 'sidebar-header') setLayout(density);
	}, []);
	return layout ? <NavigationDensityPreview layout={layout} /> : <AdminShellDemo />;
}
