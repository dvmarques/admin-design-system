import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { AdsProvider, useAdsContext } from '../src/ads-provider';
import {
	AdsTableBody,
	AdsTableCaption,
	AdsTableCell,
	AdsTableHead,
	AdsTableHeader,
	AdsTableRow,
} from '../src/data-table';
import { AdsTable } from '../src/data-table-root';
import { AdsDatePicker } from '../src/date-picker';
import { AdsPagination, type AdsPaginationLinkProps } from '../src/pagination';
import { AdsThemeControl } from '../src/theme-control';
import { AdsTimePicker } from '../src/time-picker';
import { renderWithTheme } from './test-utils';

function Probe() {
	const { density, labels, locale } = useAdsContext();
	return (
		<output>
			{locale}|{density}|{labels.pagination?.nextText ?? 'sem override'}
		</output>
	);
}

describe('AdsProvider e useAdsContext', () => {
	it('sem provider, o hook retorna os padrões pt-BR e comfortable', () => {
		render(<Probe />);
		expect(screen.getByText('pt-BR|comfortable|sem override')).toBeVisible();
	});

	it('provider define locale, density e labels para a subárvore, sem DOM próprio', () => {
		const { container } = render(
			<AdsProvider density="compact" labels={{ pagination: { nextText: 'Next' } }} locale="en-US">
				<Probe />
			</AdsProvider>,
		);
		expect(screen.getByText('en-US|compact|Next')).toBeVisible();
		expect(container.querySelector('output')?.parentElement).toBe(container);
	});

	it('provider aninhado herda do externo e sobrescreve parcialmente por chave', () => {
		render(
			<AdsProvider
				density="compact"
				labels={{ pagination: { nextText: 'Next', previousText: 'Previous' } }}
				locale="en-US"
			>
				<AdsProvider labels={{ pagination: { nextText: 'Forward' } }}>
					<Probe />
					<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
				</AdsProvider>
			</AdsProvider>,
		);
		// locale e density herdados; nextText do interno, previousText do externo.
		expect(screen.getByText('en-US|compact|Forward')).toBeVisible();
		expect(screen.getByText('Previous')).toBeVisible();
		expect(screen.getByText('Forward')).toBeVisible();
	});

	it('provider interno pode substituir locale e density do externo', () => {
		render(
			<AdsProvider density="compact" locale="en-US">
				<AdsProvider density="comfortable" locale="es-ES">
					<Probe />
				</AdsProvider>
			</AdsProvider>,
		);
		expect(screen.getByText('es-ES|comfortable|sem override')).toBeVisible();
	});

	it('valores undefined não sobrescrevem o nível anterior', () => {
		render(
			<AdsProvider labels={{ pagination: { nextText: 'Next' } }} locale="en-US">
				<AdsProvider labels={{ pagination: { nextText: undefined } }} locale={undefined}>
					<Probe />
				</AdsProvider>
			</AdsProvider>,
		);
		expect(screen.getByText('en-US|comfortable|Next')).toBeVisible();
	});
});

describe('componentes de components lendo o provider', () => {
	it('AdsPagination usa labels e density do provider; prop local vence por chave', () => {
		const { rerender } = render(
			<AdsProvider density="compact" labels={{ pagination: { nextText: 'Next' } }}>
				<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
			</AdsProvider>,
		);
		expect(screen.getByText('Next')).toBeVisible();
		// Chave não definida no provider mantém o padrão pt-BR.
		expect(screen.getByText('Anterior')).toBeVisible();
		expect(screen.getByRole('navigation')).toHaveClass('ads-pagination-compact');

		rerender(
			<AdsProvider density="compact" labels={{ pagination: { nextText: 'Next' } }}>
				<AdsPagination
					density="comfortable"
					labels={{ previousText: 'Back' }}
					onPageChange={() => undefined}
					page={2}
					pageCount={5}
				/>
			</AdsProvider>,
		);
		expect(screen.getByText('Next')).toBeVisible();
		expect(screen.getByText('Back')).toBeVisible();
		expect(screen.getByRole('navigation')).not.toHaveClass('ads-pagination-compact');
	});

	it('AdsThemeControl usa labels do provider', () => {
		render(
			<AdsProvider labels={{ themeControl: { group: 'Theme', system: 'System' } }}>
				<AdsThemeControl />
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Theme: System' })).toBeVisible();
	});

	it('AdsTimePicker usa labels do provider; prop local vence', () => {
		render(
			<AdsProvider labels={{ timePicker: { hour: 'Hour', minute: 'Minute' } }}>
				<AdsTimePicker labels={{ minute: 'Minuto local' }} />
			</AdsProvider>,
		);
		expect(screen.getByRole('combobox', { name: 'Hour' })).toBeVisible();
		expect(screen.getByRole('combobox', { name: 'Minuto local' })).toBeVisible();
	});

	it('AdsDatePicker usa locale e labels do provider; prop local de locale vence', () => {
		const { rerender } = render(
			<AdsProvider labels={{ datePicker: { openCalendar: 'Open calendar' } }} locale="en-US">
				<AdsDatePicker aria-label="Date" />
			</AdsProvider>,
		);
		expect(screen.getByRole('textbox', { name: 'Date' })).toHaveAttribute(
			'placeholder',
			'mm/dd/yyyy',
		);
		expect(screen.getByRole('button', { name: 'Open calendar' })).toBeVisible();

		rerender(
			<AdsProvider locale="en-US">
				<AdsDatePicker aria-label="Data" locale="pt-BR" />
			</AdsProvider>,
		);
		expect(screen.getByRole('textbox', { name: 'Data' })).toHaveAttribute(
			'placeholder',
			'dd/mm/aaaa',
		);
		expect(screen.getByRole('button', { name: 'Abrir calendário' })).toBeVisible();
	});

	it('AdsTable usa density do provider; sem provider, preserva herança por ancestral', () => {
		const table = (
			<AdsTable aria-label="Clientes">
				<AdsTableBody>
					<AdsTableRow>
						<AdsTableCell>Ana</AdsTableCell>
					</AdsTableRow>
				</AdsTableBody>
			</AdsTable>
		);
		const { rerender } = render(<AdsProvider density="compact">{table}</AdsProvider>);
		expect(screen.getByRole('table', { name: 'Clientes' })).toHaveAttribute(
			'data-density',
			'compact',
		);

		rerender(<main data-density="compact">{table}</main>);
		expect(screen.getByRole('table', { name: 'Clientes' })).not.toHaveAttribute('data-density');

		// Precedência: provider vence o ancestral CSS (o atributo próprio sobrescreve a herança).
		rerender(
			<main data-density="comfortable">
				<AdsProvider density="compact">{table}</AdsProvider>
			</main>,
		);
		expect(screen.getByRole('table', { name: 'Clientes' })).toHaveAttribute(
			'data-density',
			'compact',
		);

		// E a prop local vence provider e ancestral.
		rerender(
			<main data-density="compact">
				<AdsProvider density="compact">
					<AdsTable aria-label="Clientes" density="comfortable">
						<AdsTableBody>
							<AdsTableRow>
								<AdsTableCell>Ana</AdsTableCell>
							</AdsTableRow>
						</AdsTableBody>
					</AdsTable>
				</AdsProvider>
			</main>,
		);
		expect(screen.getByRole('table', { name: 'Clientes' })).toHaveAttribute(
			'data-density',
			'comfortable',
		);
	});

	it('partes apresentacionais da tabela renderizam no servidor sem a raiz cliente', () => {
		// Sem AdsTable/AdsProvider: Head/Body/Row/Header/Cell/Caption são Server Components
		// (módulo sem 'use client', conferido no verify-package sobre o dist).
		const html = renderToString(
			<table>
				<AdsTableCaption>Clientes</AdsTableCaption>
				<AdsTableHead>
					<AdsTableRow interactive={false}>
						<AdsTableHeader>Nome</AdsTableHeader>
					</AdsTableRow>
				</AdsTableHead>
				<AdsTableBody>
					<AdsTableRow>
						<AdsTableCell>Ana</AdsTableCell>
					</AdsTableRow>
				</AdsTableBody>
			</table>,
		);
		expect(html).toContain('ads-table-caption');
		expect(html).toContain('ads-table-head');
		expect(html).toContain('Ana');
	});

	it.each(['light', 'dark'] as const)('sem violações axe no tema %s', async (theme) => {
		const { container } = renderWithTheme(
			<AdsProvider
				density="compact"
				labels={{ pagination: { nextText: 'Next', previousText: 'Previous' } }}
				locale="en-US"
			>
				<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
				<AdsTable aria-label="Customers">
					<AdsTableBody>
						<AdsTableRow>
							<AdsTableCell>Ana</AdsTableCell>
						</AdsTableRow>
					</AdsTableBody>
				</AdsTable>
			</AdsProvider>,
			theme,
		);
		const results = await axe.run(container);
		expect(results.violations).toHaveLength(0);
	});
});

describe('AdsPagination: par texto/nome acessível por nível', () => {
	it('sem override, preserva os padrões pt-BR de texto e nome', () => {
		render(<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />);
		expect(screen.getByRole('button', { name: 'Página anterior' })).toHaveTextContent('Anterior');
		expect(screen.getByRole('button', { name: 'Próxima página' })).toHaveTextContent('Próxima');
	});

	it('provider parcial só com texto deriva o nome acessível do texto efetivo', () => {
		render(
			<AdsProvider labels={{ pagination: { nextText: 'Next', previousText: 'Previous' } }}>
				<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Previous', exact: true })).toHaveTextContent(
			'Previous',
		);
		expect(screen.getByRole('button', { name: 'Next', exact: true })).toHaveTextContent('Next');
	});

	it('provider aninhado que muda só o texto não herda nome incompatível do externo', () => {
		const { rerender } = render(
			<AdsProvider
				labels={{
					pagination: {
						next: 'Next page',
						nextText: 'Next',
						previous: 'Previous page',
						previousText: 'Previous',
					},
				}}
			>
				<AdsProvider labels={{ pagination: { nextText: 'Forward' } }}>
					<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
				</AdsProvider>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Previous page' })).toHaveTextContent('Previous');
		expect(screen.getByRole('button', { name: 'Forward', exact: true })).toHaveTextContent(
			'Forward',
		);

		// Nome explícito no mesmo nível do texto novo é preservado.
		rerender(
			<AdsProvider
				labels={{
					pagination: {
						next: 'Next page',
						nextText: 'Next',
						previous: 'Previous page',
						previousText: 'Previous',
					},
				}}
			>
				<AdsProvider labels={{ pagination: { next: 'Forward page', nextText: 'Forward' } }}>
					<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
				</AdsProvider>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Forward page' })).toHaveTextContent('Forward');
	});

	it('nome herdado que já contém o novo texto é preservado', () => {
		render(
			<AdsProvider labels={{ pagination: { next: 'Next page', nextText: 'Next page' } }}>
				<AdsProvider labels={{ pagination: { nextText: 'Next' } }}>
					<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
				</AdsProvider>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Next page' })).toHaveTextContent('Next');
	});

	it('prop local só com texto deriva o nome; nome explícito local é preservado', () => {
		const { rerender } = render(
			<AdsProvider
				labels={{
					pagination: {
						next: 'Next page',
						nextText: 'Next',
						previous: 'Previous page',
						previousText: 'Previous',
					},
				}}
			>
				<AdsPagination
					labels={{ nextText: 'Forward', previousText: 'Back' }}
					onPageChange={() => undefined}
					page={2}
					pageCount={5}
				/>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Back', exact: true })).toHaveTextContent('Back');
		expect(screen.getByRole('button', { name: 'Forward', exact: true })).toHaveTextContent(
			'Forward',
		);

		rerender(
			<AdsProvider labels={{ pagination: { nextText: 'Next', previousText: 'Previous' } }}>
				<AdsPagination
					labels={{ next: 'Next page', previous: 'Previous page' }}
					onPageChange={() => undefined}
					page={2}
					pageCount={5}
				/>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Previous page' })).toHaveTextContent('Previous');
		expect(screen.getByRole('button', { name: 'Next page' })).toHaveTextContent('Next');
	});

	it('modo de setas mantém as setas e usa o nome derivado do texto traduzido', () => {
		render(
			<AdsProvider labels={{ pagination: { nextText: 'Next', previousText: 'Previous' } }}>
				<AdsPagination
					navigationMode="arrows"
					onPageChange={() => undefined}
					page={2}
					pageCount={5}
				/>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Previous', exact: true })).toHaveTextContent('‹');
		expect(screen.getByRole('button', { name: 'Next', exact: true })).toHaveTextContent('›');
	});

	it('renderPageLink recebe o nome acessível derivado', () => {
		const renderPageLink = (page: number, props: AdsPaginationLinkProps) => (
			<a href={`/pagina/${page}`} {...props} />
		);
		render(
			<AdsProvider labels={{ pagination: { nextText: 'Next', previousText: 'Previous' } }}>
				<AdsPagination page={2} pageCount={5} renderPageLink={renderPageLink} />
			</AdsProvider>,
		);
		expect(screen.getByRole('link', { name: 'Previous', exact: true })).toHaveAttribute(
			'href',
			'/pagina/1',
		);
		expect(screen.getByRole('link', { name: 'Next', exact: true })).toHaveAttribute(
			'href',
			'/pagina/3',
		);
	});

	it('texto vazio não apaga o nome acessível herdado ou padrão', () => {
		render(
			<AdsProvider labels={{ pagination: { nextText: '', previous: 'Previous page' } }}>
				<AdsPagination
					labels={{ previousText: '' }}
					onPageChange={() => undefined}
					page={2}
					pageCount={5}
				/>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Previous page' })).toBeVisible();
		expect(screen.getByRole('button', { name: 'Próxima página' })).toBeVisible();
	});
});
