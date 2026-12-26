'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { OrganizationShellExample } from '../catalogo/catalog-demos';

const subscribe = () => () => {};
const getVariantSnapshot = () =>
	new URLSearchParams(window.location.search).get('variante') !== 'sem';
const getServerVariantSnapshot = () => null;

/** Documento próprio: compara a sidebar com e sem o seletor opcional (`?variante=com|sem`). */
export default function OrganizationPreviewPage() {
	const withSwitcher = useSyncExternalStore(
		subscribe,
		getVariantSnapshot,
		getServerVariantSnapshot,
	);
	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		document.documentElement.dataset.theme = params.get('theme') === 'dark' ? 'dark' : 'light';
	}, []);
	return withSwitcher === null ? null : <OrganizationShellExample withSwitcher={withSwitcher} />;
}
