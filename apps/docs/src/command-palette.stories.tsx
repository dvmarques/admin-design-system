import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AdsButton } from '@dvmarques/admin-ds-components';
import { AdsCommandPalette } from '@dvmarques/admin-ds-admin';

const meta = {
	title: 'Admin/CommandPalette',
	component: AdsCommandPalette,
	// `open`/`onOpenChange`/`groups` são obrigatórios; as stories compõem o estado no `render`.
	args: { groups: [], onOpenChange: () => {}, open: false },
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Paleta de comandos (Ctrl+K) sobre AdsDialog: busca de rotas/ações alimentada pela navegação estruturada, recentes em memória e teclado no padrão combobox/listbox. Abertura controlada; no AdsAdminShell, passar `commandPalette` é o opt-in do atalho e do gerenciamento de abertura/recentes. Sem persistência automática de recentes.',
			},
		},
	},
} satisfies Meta<typeof AdsCommandPalette>;
export default meta;
type Story = StoryObj<typeof meta>;

function PaletteDemo({ shortcut = false }: { shortcut?: boolean }) {
	const [open, setOpen] = useState(false);
	const [message, setMessage] = useState('');
	return (
		<>
			<AdsButton onClick={() => setOpen(true)}>Abrir paleta{shortcut ? ' (Ctrl+K)' : ''}</AdsButton>
			<AdsCommandPalette
				actions={[
					{ id: 'exportar', label: 'Exportar CSV', description: 'Baixa a listagem atual' },
					{ id: 'arquivar', label: 'Arquivar selecionados', disabled: true },
				]}
				groups={[
					{
						label: 'Navegação',
						items: [
							{ id: 'clientes', label: 'Clientes', href: '/clientes', keywords: ['cadastro'] },
							{ id: 'configuracoes', label: 'Configurações', href: '/configuracoes' },
							{ id: 'relatorios', label: 'Relatórios', description: 'Exportações agendadas' },
						],
					},
					{
						label: 'Cadastros',
						items: [{ id: 'novo-cliente', label: 'Novo cliente', href: '/clientes/novo' }],
					},
				]}
				onOpenChange={setOpen}
				onSelect={(item) => setMessage(`Selecionado: ${item.label}`)}
				open={open}
				shortcut={shortcut}
			/>
			<p role="status">{message}</p>
		</>
	);
}

export const GroupsAndActions: Story = {
	render: () => <PaletteDemo />,
};

export const WithShortcut: Story = {
	render: () => <PaletteDemo shortcut />,
};
