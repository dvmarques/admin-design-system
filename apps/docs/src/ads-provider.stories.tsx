import type { Meta, StoryObj } from '@storybook/react-vite';
import {
	AdsDatePicker,
	AdsPagination,
	AdsProvider,
	AdsTable,
	AdsTableBody,
	AdsTableCell,
	AdsTableRow,
	AdsThemeControl,
	useAdsContext,
} from '@dvmarques/admin-ds-components';

const meta = {
	title: 'Foundation/AdsProvider',
	component: AdsProvider,
	// `children` é obrigatório na API; as stories compõem a subárvore no `render`.
	args: { children: null },
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Fundação de locale, labels e density para a subárvore. Sem provider, cada componente usa seus padrões pt-BR; com provider, os valores valem para os descendentes e a prop local continua vencendo por chave. Providers aninhados herdam do externo e sobrescrevem parcialmente.',
			},
		},
	},
} satisfies Meta<typeof AdsProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

function ContextProbe() {
	const { density, locale } = useAdsContext();
	return (
		<p>
			Locale efetivo: <strong>{locale}</strong> · Density efetiva: <strong>{density}</strong>
		</p>
	);
}

export const EnglishCompact: Story = {
	render: () => (
		<AdsProvider
			density="compact"
			labels={{
				datePicker: { openCalendar: 'Open calendar' },
				pagination: { nextText: 'Next', previousText: 'Previous' },
				themeControl: { group: 'Theme', system: 'System' },
			}}
			locale="en-US"
		>
			<div style={{ display: 'grid', gap: '1rem' }}>
				<ContextProbe />
				<AdsThemeControl />
				<AdsDatePicker aria-label="Date" />
				<AdsTable aria-label="Customers">
					<AdsTableBody>
						<AdsTableRow>
							<AdsTableCell>Ana</AdsTableCell>
							<AdsTableCell>ana@example.com</AdsTableCell>
						</AdsTableRow>
					</AdsTableBody>
				</AdsTable>
				<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
			</div>
		</AdsProvider>
	),
};

export const DefaultsWithoutProvider: Story = {
	render: () => (
		<div style={{ display: 'grid', gap: '1rem' }}>
			<ContextProbe />
			<AdsThemeControl />
			<AdsDatePicker aria-label="Data" />
			<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
		</div>
	),
};

export const NestedProviders: Story = {
	render: () => (
		<AdsProvider
			labels={{ pagination: { nextText: 'Next', previousText: 'Previous' } }}
			locale="en-US"
		>
			<div style={{ display: 'grid', gap: '1rem' }}>
				<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
				<AdsProvider labels={{ pagination: { nextText: 'Forward' } }}>
					{/* Herda locale e previousText do externo; só nextText muda. */}
					<AdsPagination onPageChange={() => undefined} page={2} pageCount={5} />
				</AdsProvider>
			</div>
		</AdsProvider>
	),
};
