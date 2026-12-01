import type { Meta, StoryObj } from '@storybook/react-vite';
import { AdsLink } from '@dvmarques/admin-ds-components';

const meta = {
	title: 'Primitives/Link',
	component: AdsLink,
	tags: ['autodocs'],
	args: { href: '#details', children: 'Ver detalhes' },
	parameters: {
		docs: {
			description: {
				component:
					'Link textual nativo com href obrigatório e ref de âncora. O sublinhado é permanente. Aceita as para composição com roteadores e atributos HTML como target e rel. Personalize --ads-link-color, --ads-link-hover-color, --ads-link-visited-color e --ads-link-focus-color. O estado visitado mantém a cor padrão sem override.',
			},
		},
	},
} satisfies Meta<typeof AdsLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => (
		<p>
			Consulte <AdsLink {...args} /> para continuar.
		</p>
	),
};

export const External: Story = {
	render: () => (
		<AdsLink href="https://example.com" target="_blank" rel="noopener noreferrer">
			Documentação externa (nova aba)
		</AdsLink>
	),
};
