import { act, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AdsProvider } from '@dvmarques/admin-ds-components';
import { AdsSmartTable, type AdsSmartTableColumn, type AdsSmartTableProps } from '../src/index.js';

interface Sale {
	id: string;
	customer: string;
	total: number;
	note?: string;
}

const sales: Sale[] = [
	{ id: 'v1', customer: 'Ana', total: 100, note: 'Entregar pela manhã' },
	{ id: 'v2', customer: 'Bruno', total: 250 },
	{ id: 'v3', customer: 'Carla', total: 50, note: 'Cliente retira' },
];

const columns: AdsSmartTableColumn<Sale>[] = [
	{ id: 'customer', label: 'Cliente', cell: (s) => s.customer, footer: 'Total' },
	{
		id: 'total',
		label: 'Valor',
		align: 'end',
		cell: (s) => s.total,
		footer: sales.reduce((sum, s) => sum + s.total, 0),
	},
];

type Props = Partial<AdsSmartTableProps<Sale>>;

function Harness(props: Props) {
	return (
		<AdsSmartTable<Sale>
			caption="Vendas"
			columns={columns}
			getRowId={(s) => s.id}
			getRowLabel={(s) => s.customer}
			rows={sales}
			{...props}
		/>
	);
}

function Expandable(props: Props & { spy?: (ids: string[]) => void }) {
	const { spy, ...rest } = props;
	const [expanded, setExpanded] = useState<string[]>([]);
	return (
		<Harness
			expandedIds={expanded}
			onExpandedChange={(ids) => {
				spy?.(ids);
				setExpanded(ids);
			}}
			renderExpandedRow={(s) => (
				<p>
					Detalhe de {s.customer}: {s.note ?? 'sem observação'}
				</p>
			)}
			{...rest}
		/>
	);
}

async function violations(container: HTMLElement) {
	const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
	return result.violations.map((v) => v.id);
}

describe('AdsSmartTable linhas expansíveis', () => {
	it('expande e recolhe com aria-expanded/controls e detalhe só quando aberto', () => {
		const spy = vi.fn();
		render(<Expandable spy={spy} />);
		const button = screen.getByRole('button', { name: 'Expandir Ana' });
		expect(button).toHaveAttribute('aria-expanded', 'false');
		expect(screen.queryByText(/Detalhe de Ana/)).not.toBeInTheDocument();

		fireEvent.click(button);
		expect(spy).toHaveBeenCalledWith(['v1']);
		const collapse = screen.getByRole('button', { name: 'Recolher Ana' });
		expect(collapse).toHaveAttribute('aria-expanded', 'true');
		const detail = screen.getByText(/Detalhe de Ana/);
		const detailRow = detail.closest('tr')!;
		expect(collapse.getAttribute('aria-controls')).toBe(detailRow.id);
		expect(detailRow.querySelector('td')).toHaveAttribute('colspan', '3');

		fireEvent.click(collapse);
		expect(spy).toHaveBeenLastCalledWith([]);
		expect(screen.queryByText(/Detalhe de Ana/)).not.toBeInTheDocument();
	});

	it('é controlado: sem aplicar a lista, nada muda; ids de outras páginas são preservados', () => {
		const onExpandedChange = vi.fn();
		render(
			<Harness
				expandedIds={['outra-pagina']}
				onExpandedChange={onExpandedChange}
				renderExpandedRow={(s) => <p>Detalhe de {s.customer}</p>}
			/>,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Expandir Bruno' }));
		expect(onExpandedChange).toHaveBeenCalledWith(['outra-pagina', 'v2']);
		expect(screen.queryByText(/Detalhe de Bruno/)).not.toBeInTheDocument();
	});

	it('sem renderExpandedRow ou sem onExpandedChange não há coluna de expansão', () => {
		const { rerender } = render(<Harness renderExpandedRow={() => <p>Detalhe</p>} />);
		expect(screen.queryByRole('button', { name: /Expandir/ })).not.toBeInTheDocument();
		rerender(<Harness onExpandedChange={() => {}} />);
		expect(screen.queryByRole('button', { name: /Expandir/ })).not.toBeInTheDocument();
	});

	it('isRowExpandable retira o botão e nunca renderiza o detalhe', () => {
		render(
			<Harness
				expandedIds={['v2']}
				isRowExpandable={(s) => s.note !== undefined}
				onExpandedChange={() => {}}
				renderExpandedRow={(s) => <p>Detalhe de {s.customer}</p>}
			/>,
		);
		expect(screen.getByRole('button', { name: 'Expandir Ana' })).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: /Bruno/ })).not.toBeInTheDocument();
		expect(screen.queryByText(/Detalhe de Bruno/)).not.toBeInTheDocument();
	});

	it('textos vêm de labels e do AdsProvider', () => {
		render(
			<AdsProvider
				labels={{
					smartTable: {
						expandColumn: 'Mais',
						expandRow: (label) => `Abrir ${label}`,
						collapseRow: (label) => `Fechar ${label}`,
					},
				}}
			>
				<Expandable />
			</AdsProvider>,
		);
		expect(screen.getByRole('columnheader', { name: 'Mais' })).toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: 'Abrir Carla' }));
		expect(screen.getByRole('button', { name: 'Fechar Carla' })).toBeInTheDocument();
	});

	it('combina com seleção e striped sem inverter a paridade', () => {
		const onSelectionChange = vi.fn();
		render(
			<Expandable
				expandedIds={['v1']}
				onSelectionChange={onSelectionChange}
				selectedIds={[]}
				striped
			/>,
		);
		const table = screen.getByRole('table', { name: 'Vendas' });
		const rows = within(table).getAllByRole('row');
		// Cabeçalho, Ana, detalhe, Bruno, Carla, rodapé.
		expect(rows).toHaveLength(6);
		expect(rows[1]).toHaveAttribute('data-stripe', 'odd');
		expect(rows[3]).toHaveAttribute('data-stripe', 'even');
		expect(rows[4]).toHaveAttribute('data-stripe', 'odd');
		fireEvent.click(screen.getByRole('checkbox', { name: 'Selecionar Bruno' }));
		expect(onSelectionChange).toHaveBeenCalledWith(['v2']);
	});
});

describe('AdsSmartTable rodapé de totais', () => {
	it('renderiza tfoot alinhado às colunas, com células de expansão/seleção vazias', () => {
		render(<Expandable onSelectionChange={() => {}} selectedIds={[]} />);
		const table = screen.getByRole('table', { name: 'Vendas' });
		const foot = table.querySelector('tfoot')!;
		const cells = within(foot).getAllByRole('cell');
		expect(cells.map((c) => c.textContent)).toEqual(['', '', 'Total', '400']);
		expect(cells[3]).toHaveClass('text-right');
	});

	it('segue colunas visíveis e some sem footer visível', () => {
		const { rerender } = render(<Harness hiddenColumnIds={['total']} />);
		expect(screen.getByText('Total')).toBeInTheDocument();
		expect(screen.queryByText('400')).not.toBeInTheDocument();
		rerender(<Harness hiddenColumnIds={['customer', 'total']} />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
	});

	it('não aparece em carregamento, erro ou vazio', () => {
		const { rerender } = render(<Harness loading />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
		rerender(<Harness error="Falha" />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
		rerender(<Harness rows={[]} />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
	});

	it('estado vazio falsy sem linhas não exibe rodapé, com ou sem virtualização', () => {
		const { rerender } = render(<Harness emptyState={false} rows={[]} />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
		rerender(<Harness emptyState="" rows={[]} />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
		rerender(
			<Harness emptyState={false} rows={[]} virtualization={{ rowHeight: 44, height: 200 }} />,
		);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
		// Só o cabeçalho conta nas linhas ARIA, sem rodapé fantasma.
		expect(screen.getByRole('table', { name: 'Vendas' })).toHaveAttribute('aria-rowcount', '1');
		rerender(<Harness emptyState="" rows={[]} virtualization={{ rowHeight: 44, height: 200 }} />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
	});

	it('sem footer em nenhuma coluna, não há tfoot', () => {
		render(<Harness columns={columns.map((column) => ({ ...column, footer: undefined }))} />);
		expect(document.querySelector('tfoot')).not.toBeInTheDocument();
	});
});

describe('AdsSmartTable expansão, totais e virtualização', () => {
	it('virtualização tem precedência sobre a expansão e mantém o rodapé', () => {
		render(<Expandable expandedIds={['v1']} virtualization={{ rowHeight: 44, height: 200 }} />);
		expect(screen.queryByRole('button', { name: /Expandir|Recolher/ })).not.toBeInTheDocument();
		expect(screen.queryByText(/Detalhe de Ana/)).not.toBeInTheDocument();
		const table = screen.getByRole('table', { name: 'Vendas' });
		// Cabeçalho + 3 linhas + rodapé de totais.
		expect(table).toHaveAttribute('aria-rowcount', '5');
		const footRow = table.querySelector('tfoot tr')!;
		expect(footRow).toHaveAttribute('aria-rowindex', '5');
		expect(table.querySelector('tfoot')).toHaveTextContent('400');
	});

	it('janela parcial conta cabeçalho, todas as linhas e o rodapé', () => {
		const many: Sale[] = Array.from({ length: 100 }, (_, i) => ({
			id: `v${i + 1}`,
			customer: `Cliente ${i + 1}`,
			total: 1,
		}));
		render(<Harness rows={many} virtualization={{ rowHeight: 44, height: 132, overscan: 0 }} />);
		const table = screen.getByRole('table', { name: 'Vendas' });
		expect(table).toHaveAttribute('aria-rowcount', '102');
		expect(table.querySelectorAll('tbody tr[aria-rowindex]').length).toBeLessThan(100);
		expect(table.querySelector('tfoot tr')).toHaveAttribute('aria-rowindex', '102');
	});

	it('sem rodapé, a contagem virtualizada é só cabeçalho mais linhas', () => {
		render(
			<Harness
				columns={columns.map((column) => ({ ...column, footer: undefined }))}
				virtualization={{ rowHeight: 44, height: 200 }}
			/>,
		);
		const table = screen.getByRole('table', { name: 'Vendas' });
		expect(table).toHaveAttribute('aria-rowcount', '4');
		expect(table.querySelector('tfoot')).not.toBeInTheDocument();
	});

	it('reserva inferior acompanha a altura real do rodapé via ResizeObserver', () => {
		let notify: (() => void) | undefined;
		const disconnect = vi.fn();
		const observe = vi.fn();
		class FakeResizeObserver {
			constructor(callback: () => void) {
				notify = callback;
			}
			observe = observe;
			disconnect = disconnect;
		}
		vi.stubGlobal('ResizeObserver', FakeResizeObserver);
		let footerHeight = 88;
		const rect = vi
			.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
			.mockImplementation(function (this: HTMLElement) {
				return { height: this.tagName === 'TFOOT' ? footerHeight : 0 } as DOMRect;
			});
		try {
			const { unmount } = render(<Harness virtualization={{ rowHeight: 44, height: 200 }} />);
			const region = screen.getByRole('region', { name: 'Vendas' });
			expect(observe).toHaveBeenCalledWith(document.querySelector('tfoot'));
			expect(region.style.getPropertyValue('--ads-smart-table-foot-height')).toBe('88px');
			// Reflow do conteúdo do rodapé: nova altura medida atualiza a reserva.
			footerHeight = 120;
			act(() => notify?.());
			expect(region.style.getPropertyValue('--ads-smart-table-foot-height')).toBe('120px');
			unmount();
			expect(disconnect).toHaveBeenCalled();
		} finally {
			rect.mockRestore();
			vi.unstubAllGlobals();
		}
	});

	it('axe sem violações com detalhe aberto, nos temas claro e escuro', async () => {
		const { container, rerender } = render(<Expandable expandedIds={['v1']} />);
		expect(await violations(container)).toEqual([]);
		rerender(
			<div data-theme="dark">
				<Expandable expandedIds={['v1']} />
			</div>,
		);
		expect(await violations(container)).toEqual([]);
	});
});
