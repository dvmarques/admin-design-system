import type { Meta, StoryObj } from '@storybook/react-vite';
import { AdsButton, AdsContextBanner, AdsPermissionNotice } from '@dvmarques/admin-ds-components';

const meta = {
	title: 'Feedback/ContextBanner',
	component: AdsContextBanner,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Banner persistente de contexto (homologação, impersonação, somente leitura) e padrão de permissão. Reutiliza AdsAlert com variantes restritas e não dispensável por padrão.',
			},
		},
	},
} satisfies Meta<typeof AdsContextBanner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Staging: Story = {
	args: {
		title: 'Ambiente de homologação',
		children: 'Os dados exibidos não são reais e as ações não afetam a produção.',
	},
};

export const Impersonation: Story = {
	render: () => (
		<AdsContextBanner
			actions={
				<AdsButton size="sm" variant="secondary">
					Sair da impersonação
				</AdsButton>
			}
			title="Você está agindo como outra pessoa"
			variant="danger"
		>
			As ações serão registradas em nome da conta acessada.
		</AdsContextBanner>
	),
};

export const ReadOnly: Story = {
	args: {
		role: 'note',
		title: 'Somente leitura',
		variant: 'info',
		children: 'Você pode consultar os registros, mas não alterá-los neste contexto.',
	},
};

export const Dismissible: Story = {
	args: {
		dismissible: true,
		title: 'Janela de manutenção programada',
		children: 'Só dispense quando esconder o aviso for seguro para o contexto.',
	},
};

export const Permission: Story = {
	render: () => (
		<div style={{ display: 'grid', gap: '1rem' }}>
			<AdsPermissionNotice onRequestAccess={() => undefined}>
				Você não tem permissão para aprovar pagamentos. Solicite acesso ao perfil financeiro para
				continuar.
			</AdsPermissionNotice>
			<AdsPermissionNotice title="Aprovação restrita">
				Somente administradores podem aprovar pagamentos acima do limite.
			</AdsPermissionNotice>
		</div>
	),
};
