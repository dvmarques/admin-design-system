import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AdsProvider } from '@dvmarques/admin-ds-components';
import {
	AdsAdminShell,
	AdsCommandPalette,
	type AdsCommandPaletteGroup,
	type AdsCommandPaletteItem,
} from '../src/index.js';

const groups: AdsCommandPaletteGroup[] = [
	{
		label: 'Navegação',
		items: [
			{ id: 'clientes', label: 'Clientes', href: '/clientes', keywords: ['cadastro'] },
			{ id: 'config', label: 'Configurações', href: '/configuracoes' },
			{ id: 'relatorios', label: 'Relatórios', description: 'Exportações', disabled: true },
		],
	},
	{
		label: 'Cadastros',
		items: [{ id: 'novo-cliente', label: 'Novo cliente', href: '/clientes/novo' }],
	},
];
const actions: AdsCommandPaletteItem[] = [{ id: 'exportar', label: 'Exportar CSV' }];

function Harness({
	onSelect,
	shortcut = false,
}: {
	onSelect?: (item: AdsCommandPaletteItem) => void;
	shortcut?: boolean;
}) {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button onClick={() => setOpen(true)} type="button">
				Abrir busca
			</button>
			<input aria-label="Campo qualquer" />
			<AdsCommandPalette
				actions={actions}
				groups={groups}
				onOpenChange={setOpen}
				onSelect={onSelect}
				open={open}
				shortcut={shortcut}
			/>
		</>
	);
}

describe('AdsCommandPalette', () => {
	it('abre com foco na busca, lista grupos/ações e anuncia a contagem', async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByRole('button', { name: 'Abrir busca' }));
		const search = screen.getByRole('combobox', { name: 'Buscar comandos' });
		await waitFor(() => expect(search).toHaveFocus());
		expect(screen.getByRole('listbox', { name: 'Buscar comandos' })).toBeInTheDocument();
		expect(screen.getByRole('group', { name: 'Navegação' })).toBeInTheDocument();
		expect(screen.getByRole('group', { name: 'Ações' })).toBeInTheDocument();
		expect(screen.getByText('5 resultados')).toBeInTheDocument();
		const first = screen.getByRole('option', { name: /Clientes/ });
		expect(first).toHaveAttribute('aria-selected', 'true');
		expect(search).toHaveAttribute('aria-activedescendant', first.id);
	});

	it('filtra sem acento/caixa por label, keywords e grupo; vazio tem estado próprio', async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByRole('button', { name: 'Abrir busca' }));
		const search = screen.getByRole('combobox', { name: 'Buscar comandos' });
		await user.type(search, 'configuracoes');
		expect(screen.getByRole('option', { name: /Configurações/ })).toBeInTheDocument();
		expect(screen.queryByRole('option', { name: /Clientes/ })).not.toBeInTheDocument();
		await user.clear(search);
		await user.type(search, 'cadastro');
		expect(screen.getByRole('option', { name: /Clientes/ })).toBeInTheDocument();
		await user.clear(search);
		await user.type(search, 'navegacao novo');
		expect(screen.getByText('Nenhum resultado para a busca.')).toBeInTheDocument();
		// Estado vazio: a listbox segue montada e o combobox aponta para ela.
		const listbox = screen.getByRole('listbox', { name: 'Buscar comandos' });
		expect(search).toHaveAttribute('aria-expanded', 'true');
		expect(search).toHaveAttribute('aria-controls', listbox.id);
		expect(search).not.toHaveAttribute('aria-activedescendant');
		expect(screen.queryByRole('option')).not.toBeInTheDocument();
		await user.keyboard('{Enter}');
		expect(screen.getByRole('combobox', { name: 'Buscar comandos' })).toBeInTheDocument();
	});

	it('setas ciclam pulando desabilitados; Home/End/PageUp/PageDown movem o ativo', async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.click(screen.getByRole('button', { name: 'Abrir busca' }));
		const search = screen.getByRole('combobox', { name: 'Buscar comandos' });
		const activeName = () =>
			document.getElementById(search.getAttribute('aria-activedescendant') ?? '')?.textContent;
		expect(activeName()).toContain('Clientes');
		await user.keyboard('{ArrowDown}');
		expect(activeName()).toContain('Configurações');
		await user.keyboard('{ArrowDown}'); // pula Relatórios (desabilitado)
		expect(activeName()).toContain('Novo cliente');
		await user.keyboard('{ArrowDown}');
		expect(activeName()).toContain('Exportar CSV');
		await user.keyboard('{ArrowDown}'); // ciclo
		expect(activeName()).toContain('Clientes');
		await user.keyboard('{ArrowUp}');
		expect(activeName()).toContain('Exportar CSV');
		await user.keyboard('{Home}');
		expect(activeName()).toContain('Clientes');
		await user.keyboard('{End}');
		expect(activeName()).toContain('Exportar CSV');
		await user.keyboard('{PageUp}');
		expect(activeName()).toContain('Clientes');
	});

	it('Enter seleciona, chama handlers, fecha, devolve o foco e registra recente', async () => {
		const user = userEvent.setup();
		const onSelect = vi.fn();
		render(<Harness onSelect={onSelect} />);
		const trigger = screen.getByRole('button', { name: 'Abrir busca' });
		await user.click(trigger);
		await user.keyboard('{ArrowDown}{Enter}');
		expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'config' }));
		await waitFor(() =>
			expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument(),
		);
		await waitFor(() => expect(trigger).toHaveFocus());
		await user.click(trigger);
		const recent = screen.getByRole('group', { name: 'Recentes' });
		expect(recent).toHaveTextContent('Configurações');
		// Com busca, a seção de recentes some (sem duplicar o item).
		await user.type(screen.getByRole('combobox', { name: 'Buscar comandos' }), 'config');
		expect(screen.queryByRole('group', { name: 'Recentes' })).not.toBeInTheDocument();
		expect(screen.getAllByRole('option', { name: /Configurações/ })).toHaveLength(1);
	});

	it('clique seleciona; desabilitado não seleciona; Escape fecha', async () => {
		const user = userEvent.setup();
		const onSelect = vi.fn();
		render(<Harness onSelect={onSelect} />);
		await user.click(screen.getByRole('button', { name: 'Abrir busca' }));
		await user.click(screen.getByRole('option', { name: /Relatórios/ }));
		expect(onSelect).not.toHaveBeenCalled();
		expect(screen.getByRole('combobox', { name: 'Buscar comandos' })).toBeInTheDocument();
		await user.click(screen.getByRole('option', { name: /Exportar CSV/ }));
		expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'exportar' }));
		await user.click(screen.getByRole('button', { name: 'Abrir busca' }));
		await user.keyboard('{Escape}');
		await waitFor(() =>
			expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument(),
		);
	});

	it('item só com href: Enter e clique selecionam exatamente uma vez cada', async () => {
		const user = userEvent.setup();
		const onOpenChange = vi.fn();
		const onRecentIdsChange = vi.fn();
		render(
			<AdsCommandPalette
				groups={groups}
				onOpenChange={onOpenChange}
				onRecentIdsChange={onRecentIdsChange}
				open
			/>,
		);
		const link = screen.getByRole('option', { name: /Clientes/ });
		expect(link).toHaveAttribute('href', '/clientes');
		const click = vi.fn((event: MouseEvent) => event.preventDefault());
		link.addEventListener('click', click);
		await waitFor(() =>
			expect(screen.getByRole('combobox', { name: 'Buscar comandos' })).toHaveFocus(),
		);
		await user.keyboard('{Enter}');
		expect(click).toHaveBeenCalledTimes(1);
		expect(onRecentIdsChange).toHaveBeenCalledTimes(1);
		expect(onRecentIdsChange).toHaveBeenCalledWith(['clientes']);
		expect(onOpenChange).toHaveBeenCalledTimes(1);
		expect(onOpenChange).toHaveBeenCalledWith(false);
		await user.click(link);
		expect(click).toHaveBeenCalledTimes(2);
		expect(onRecentIdsChange).toHaveBeenCalledTimes(2);
		expect(onOpenChange).toHaveBeenCalledTimes(2);
	});

	it('ids com pontuação não colidem no DOM nem no aria-activedescendant', async () => {
		const user = userEvent.setup();
		render(
			<AdsCommandPalette
				groups={[
					{
						items: [
							{ id: 'rota/a', label: 'Rota barra', href: '/rota-a' },
							{ id: 'rota-a', label: 'Rota hífen', href: '/rota/a' },
						],
					},
				]}
				onOpenChange={() => {}}
				open
			/>,
		);
		const search = screen.getByRole('combobox', { name: 'Buscar comandos' });
		const barra = screen.getByRole('option', { name: /Rota barra/ });
		const hifen = screen.getByRole('option', { name: /Rota hífen/ });
		expect(barra.id).not.toBe(hifen.id);
		expect(search).toHaveAttribute('aria-activedescendant', barra.id);
		await waitFor(() => expect(search).toHaveFocus());
		await user.keyboard('{ArrowDown}');
		expect(search).toHaveAttribute('aria-activedescendant', hifen.id);
	});

	it('recentes controlados: recentIds manda e onRecentIdsChange avisa', async () => {
		const user = userEvent.setup();
		const onRecentIdsChange = vi.fn();
		render(
			<AdsCommandPalette
				groups={groups}
				onOpenChange={() => {}}
				onRecentIdsChange={onRecentIdsChange}
				onSelect={() => {}}
				open
				recentIds={['novo-cliente', 'inexistente']}
			/>,
		);
		expect(screen.getByRole('group', { name: 'Recentes' })).toHaveTextContent('Novo cliente');
		await waitFor(() =>
			expect(screen.getByRole('combobox', { name: 'Buscar comandos' })).toHaveFocus(),
		);
		await user.keyboard('{ArrowDown}{Enter}');
		expect(onRecentIdsChange).toHaveBeenCalledWith(['clientes', 'novo-cliente']);
	});

	it('recentes controlados com duplicatas são normalizados antes do teto', () => {
		render(
			<AdsCommandPalette
				groups={groups}
				maxRecents={3}
				onOpenChange={() => {}}
				open
				recentIds={['clientes', 'clientes', 'inexistente', 'relatorios', 'novo-cliente', 'config']}
			/>,
		);
		const recent = screen.getByRole('group', { name: 'Recentes' });
		const options = [...recent.querySelectorAll('[role="option"]')];
		expect(options.map((option) => option.textContent)).toEqual([
			expect.stringContaining('Clientes'),
			expect.stringContaining('Novo cliente'),
			expect.stringContaining('Configurações'),
		]);
		expect(new Set(options.map((option) => option.id)).size).toBe(options.length);
	});

	it('seleção emite recentes normalizados: aplicar o callback não perde válidos exibidos', async () => {
		const user = userEvent.setup();
		const onRecentIdsChange = vi.fn();
		function Controlled() {
			const [open, setOpen] = useState(false);
			const [recentIds, setRecentIds] = useState([
				'clientes',
				'clientes',
				'inexistente',
				'relatorios',
				'novo-cliente',
				'config',
			]);
			return (
				<>
					<button onClick={() => setOpen(true)} type="button">
						Abrir busca
					</button>
					<AdsCommandPalette
						groups={groups}
						maxRecents={3}
						onOpenChange={setOpen}
						onRecentIdsChange={(next) => {
							onRecentIdsChange(next);
							setRecentIds(next);
						}}
						onSelect={() => {}}
						open={open}
						recentIds={recentIds}
					/>
				</>
			);
		}
		render(<Controlled />);
		await user.click(screen.getByRole('button', { name: 'Abrir busca' }));
		const recentNames = () =>
			[...screen.getByRole('group', { name: 'Recentes' }).querySelectorAll('[role="option"]')].map(
				(option) => option.textContent,
			);
		expect(recentNames()).toEqual([
			expect.stringContaining('Clientes'),
			expect.stringContaining('Novo cliente'),
			expect.stringContaining('Configurações'),
		]);
		await waitFor(() =>
			expect(screen.getByRole('combobox', { name: 'Buscar comandos' })).toHaveFocus(),
		);
		await user.keyboard('{Enter}'); // seleciona Clientes, primeiro recente
		expect(onRecentIdsChange).toHaveBeenCalledTimes(1);
		expect(onRecentIdsChange).toHaveBeenCalledWith(['clientes', 'novo-cliente', 'config']);
		await waitFor(() =>
			expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument(),
		);
		await user.click(screen.getByRole('button', { name: 'Abrir busca' }));
		expect(recentNames()).toEqual([
			expect.stringContaining('Clientes'),
			expect.stringContaining('Novo cliente'),
			expect.stringContaining('Configurações'),
		]);
	});

	it('atalho só com opt-in e ignorado em campo de edição com a paleta fechada', async () => {
		const user = userEvent.setup();
		render(<Harness shortcut />);
		await user.keyboard('{Control>}k{/Control}');
		expect(screen.getByRole('combobox', { name: 'Buscar comandos' })).toBeInTheDocument();
		await user.keyboard('{Control>}k{/Control}');
		await waitFor(() =>
			expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument(),
		);
		await user.click(screen.getByLabelText('Campo qualquer'));
		await user.keyboard('{Control>}k{/Control}');
		expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument();
	});

	it('sem shortcut, Ctrl+K não abre', async () => {
		const user = userEvent.setup();
		render(<Harness />);
		await user.keyboard('{Control>}k{/Control}');
		expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument();
	});

	it('labels do AdsProvider e da prop local vencem por chave', () => {
		render(
			<AdsProvider
				labels={{ commandPalette: { placeholder: 'Buscar no sistema…', recent: 'Usados' } }}
			>
				<AdsCommandPalette
					groups={groups}
					labels={{ empty: 'Nada por aqui.' }}
					onOpenChange={() => {}}
					open
					recentIds={['clientes']}
				/>
			</AdsProvider>,
		);
		expect(screen.getByPlaceholderText('Buscar no sistema…')).toBeInTheDocument();
		expect(screen.getByRole('group', { name: 'Usados' })).toBeInTheDocument();
	});

	it('sem violações axe com a paleta aberta e no estado vazio', async () => {
		const user = userEvent.setup();
		render(<AdsCommandPalette actions={actions} groups={groups} onOpenChange={() => {}} open />);
		const axeOptions = { rules: { 'color-contrast': { enabled: false } } };
		expect((await axe.run(document.body, axeOptions)).violations).toEqual([]);
		await user.type(screen.getByRole('combobox', { name: 'Buscar comandos' }), 'nada-aqui');
		expect(screen.getByText('Nenhum resultado para a busca.')).toBeInTheDocument();
		expect((await axe.run(document.body, axeOptions)).violations).toEqual([]);
	});
});

describe('AdsAdminShell com commandPalette', () => {
	it('Ctrl+K abre e fecha a paleta integrada; seleção chama onSelect', async () => {
		const user = userEvent.setup();
		const onSelect = vi.fn();
		render(
			<AdsAdminShell commandPalette={{ actions, groups, onSelect }}>
				<AdsAdminShell.Main>Conteúdo</AdsAdminShell.Main>
			</AdsAdminShell>,
		);
		await user.keyboard('{Control>}k{/Control}');
		expect(screen.getByRole('combobox', { name: 'Buscar comandos' })).toBeInTheDocument();
		await user.type(screen.getByRole('combobox', { name: 'Buscar comandos' }), 'exportar');
		await user.keyboard('{Enter}');
		expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'exportar' }));
		await waitFor(() =>
			expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument(),
		);
	});

	it('shortcut={false} na configuração desliga o atalho', async () => {
		const user = userEvent.setup();
		render(
			<AdsAdminShell commandPalette={{ groups, shortcut: false }}>
				<AdsAdminShell.Main>Conteúdo</AdsAdminShell.Main>
			</AdsAdminShell>,
		);
		await user.keyboard('{Control>}k{/Control}');
		expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument();
	});

	it('sem a prop, nenhum atalho é registrado', async () => {
		const user = userEvent.setup();
		render(
			<AdsAdminShell>
				<AdsAdminShell.Main>Conteúdo</AdsAdminShell.Main>
			</AdsAdminShell>,
		);
		await user.keyboard('{Control>}k{/Control}');
		expect(screen.queryByRole('combobox', { name: 'Buscar comandos' })).not.toBeInTheDocument();
		fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});
});
