import { fireEvent, render as renderReact, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DemoNavigation, demoNavigationGroups, demoNavigationItems } from '../app/demo-navigation';

import { AdsAdminShell } from '@dvmarques/admin-ds-admin';
import type { ReactNode } from 'react';

function render(node: ReactNode) {
	const view = renderReact(<AdsAdminShell>{node}</AdsAdminShell>);
	return {
		...view,
		rerender: (next: ReactNode) => view.rerender(<AdsAdminShell>{next}</AdsAdminShell>),
	};
}

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

describe('DemoNavigation', () => {
	beforeEach(() => {
		pathname = '/';
	});

	it('distingue visualmente todos os destinos disponíveis na sidebar recolhida', () => {
		const { container } = render(<DemoNavigation />);
		const symbols = [...container.querySelectorAll('.ads-sidebar-icon')].map(
			(node) => node.innerHTML,
		);
		expect(symbols.length).toBeGreaterThan(0);
		expect(new Set(symbols).size).toBe(symbols.length);
	});

	it('ordena os itens dentro de cada grupo sem alterar a ordem dos grupos', () => {
		expect(demoNavigationGroups.map((group) => group.label)).toEqual([
			'Básicos',
			'Formulários',
			'Navegação',
			'Feedback',
			'Dados',
			'Layout e dashboard',
			'Tabelas e filtros',
			'Fluxos',
			'Conta e contexto',
		]);
		for (const group of demoNavigationGroups) {
			const labels = group.items.map((item) => item.label);
			expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'pt-BR')));
		}
	});
	it('lists one link per route with the application-provided hrefs', () => {
		render(<DemoNavigation />);

		for (const item of demoNavigationItems) {
			expect(screen.getByRole('link', { name: item.label, hidden: true })).toHaveAttribute(
				'href',
				item.href,
			);
		}
	});

	it.each(demoNavigationItems.map((item) => [item.href, item.label] as const))(
		'marks only the current route (%s) with aria-current="page"',
		(href, label) => {
			pathname = href;
			render(<DemoNavigation />);

			const marked = screen
				.getAllByRole('link', { hidden: true })
				.filter((link) => link.getAttribute('aria-current') === 'page');
			expect(marked).toHaveLength(1);
			expect(marked[0]).toHaveAccessibleName(label);
		},
	);

	it('atualiza o grupo ativo independentemente da expansão manual', () => {
		pathname = '/catalogo/input';
		const { container, rerender } = render(<DemoNavigation />);
		const activeGroups = () => container.querySelectorAll('details[data-active="true"]');
		expect(activeGroups()).toHaveLength(1);
		expect(activeGroups()[0]).toHaveTextContent('Formulários');
		expect(container.querySelector('.demo-navigation')).toHaveAttribute(
			'data-collapsed-density',
			'compact',
		);
		pathname = '/';
		rerender(<DemoNavigation />);
		expect(activeGroups()).toHaveLength(0);
	});
	it('marks nothing for a route without a navigation item', () => {
		pathname = '/rota-sem-item';
		render(<DemoNavigation />);

		expect(screen.getAllByRole('link').some((link) => link.hasAttribute('aria-current'))).toBe(
			false,
		);
	});
	it('preserves group identity and manual expansion when the destination group opens', () => {
		const { rerender } = render(<DemoNavigation />);
		const basics = screen.getByText('Básicos', { exact: true }).closest('details')!;
		const data = screen.getByText('Dados', { exact: true }).closest('details')!;
		basics.open = true;
		fireEvent(basics, new Event('toggle'));
		data.open = false;
		fireEvent(data, new Event('toggle'));
		pathname = '/catalogo/input';
		rerender(<DemoNavigation />);
		expect(screen.getByText('Básicos', { exact: true }).closest('details')).toBe(basics);
		expect(basics).toHaveAttribute('open');
		expect(data).not.toHaveAttribute('open');
		expect(screen.getByText('Formulários', { exact: true }).closest('details')).toHaveAttribute(
			'open',
		);
		pathname = '/catalogo/textarea';
		rerender(<DemoNavigation />);
		expect(basics).toHaveAttribute('open');
		expect(data).not.toHaveAttribute('open');
	});
});
