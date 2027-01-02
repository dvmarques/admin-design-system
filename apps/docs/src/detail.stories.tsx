import type { Meta, StoryObj } from '@storybook/react-vite';
import {
	AdsBadge,
	AdsButton,
	AdsDescriptionItem,
	AdsDescriptionList,
	AdsTimeline,
	AdsTimelineItem,
} from '@dvmarques/admin-ds-components';

const meta = {
	title: 'Dados/Detail',
	component: AdsDescriptionList,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Padrão de página de detalhe: pares rótulo/valor com semântica dl/dt/dd e timeline de atividade/auditoria como lista ordenada, com avatar do ator, badge e carimbo semântico.',
			},
		},
	},
} satisfies Meta<typeof AdsDescriptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const DetailPage: Story = {
	render: () => (
		<div style={{ display: 'grid', gap: '2rem' }}>
			<AdsDescriptionList aria-label="Dados do cliente" columns={2}>
				<AdsDescriptionItem label="Nome">Cliente Exemplo</AdsDescriptionItem>
				<AdsDescriptionItem label="Status">
					<AdsBadge variant="success">Ativo</AdsBadge>
				</AdsDescriptionItem>
				<AdsDescriptionItem
					actions={
						<AdsButton size="sm" variant="ghost">
							Editar
						</AdsButton>
					}
					description="Usado para notificações"
					label="E-mail"
				>
					cliente@exemplo.com
				</AdsDescriptionItem>
				<AdsDescriptionItem label="Telefone" />
			</AdsDescriptionList>
			<AdsTimeline aria-label="Histórico do registro">
				<AdsTimelineItem
					actor={{ name: 'Maria Silva' }}
					badge={<AdsBadge variant="success">Aprovado</AdsBadge>}
					dateTime="2027-01-02T09:41:00-03:00"
					timestamp="02/01/2027 às 09:41"
					title="alterou o status"
				>
					Motivo registrado na análise.
				</AdsTimelineItem>
				<AdsTimelineItem
					dateTime="2027-01-01T15:00:00-03:00"
					timestamp="01/01/2027 às 15:00"
					title="Registro criado"
					tone="primary"
				/>
			</AdsTimeline>
		</div>
	),
};

export const Compact: Story = {
	render: () => (
		<div style={{ display: 'grid', gap: '2rem' }}>
			<AdsDescriptionList aria-label="Dados do cliente" density="compact">
				<AdsDescriptionItem label="Nome">Cliente Exemplo</AdsDescriptionItem>
				<AdsDescriptionItem label="Plano">Profissional</AdsDescriptionItem>
				<AdsDescriptionItem label="Telefone" />
			</AdsDescriptionList>
			<AdsTimeline aria-label="Histórico do registro" density="compact">
				<AdsTimelineItem actor={{ name: 'Maria Silva' }} title="alterou o status" />
				<AdsTimelineItem title="Registro criado" tone="primary" />
			</AdsTimeline>
		</div>
	),
};
