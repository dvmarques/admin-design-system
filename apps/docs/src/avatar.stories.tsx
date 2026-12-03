import type { Meta, StoryObj } from '@storybook/react-vite';
import { AdsAvatar } from '@dvmarques/admin-ds-components';

const meta = {
	title: 'Primitives/Avatar',
	component: AdsAvatar,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component: 'Representação de pessoa ou entidade com imagem e fallback acessível.',
			},
		},
	},
} satisfies Meta<typeof AdsAvatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Fallbacks: Story = {
	args: { fallback: 'AS' },
	render: () => (
		<div className="flex items-center gap-3">
			<AdsAvatar alt="Ana Silva" fallback="AS" size="sm" />
			<AdsAvatar alt="Bruno Costa" fallback="BC" />
			<AdsAvatar alt="Carla Lima" fallback="CL" size="lg" />
		</div>
	),
};

const photo = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#4f46e5"/><circle cx="20" cy="16" r="7" fill="#fff"/><path d="M6 40a14 14 0 0 1 28 0Z" fill="#fff"/></svg>',
)}`;

/** Borda exclusiva da foto e tamanho de perfil (192 px na raiz padrão). */
export const PhotoBordersAndProfile: Story = {
	args: { fallback: 'AS' },
	render: () => (
		<div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
			<AdsAvatar alt="Foto com borda" fallback="AS" photoBorder="control" src={photo} />
			<AdsAvatar alt="Foto sem borda" fallback="AS" photoBorder="none" src={photo} />
			<AdsAvatar
				alt="Foto de perfil"
				fallback="AS"
				photoBorder="control"
				size="profile"
				src={photo}
			/>
			<AdsAvatar fallback="AS" size="profile" tone="primary" />
		</div>
	),
};
