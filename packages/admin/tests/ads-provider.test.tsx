import { AdsProvider } from '@dvmarques/admin-ds-components';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
	AdsAccountMenu,
	AdsBulkActionBar,
	AdsFilterBar,
	AdsNotificationCenter,
	AdsOrganizationSwitcher,
	AdsSmartTable,
	AdsStepForm,
	type AdsSmartTableColumn,
} from '../src/index.js';

describe('componentes administrativos lendo o AdsProvider', () => {
	it('AdsAccountMenu usa labels do provider; prop local vence por chave', () => {
		render(
			<AdsProvider labels={{ accountMenu: { trigger: 'Account menu', panel: 'Account' } }}>
				<AdsAccountMenu groups={[]} labels={{ panel: 'Conta local' }} user={{ name: 'Ana' }} />
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: /Account menu/ })).toBeVisible();
	});

	it('AdsBulkActionBar usa labels do provider', () => {
		render(
			<AdsProvider
				labels={{
					bulkActionBar: {
						clear: 'Clear selection',
						region: 'Bulk actions',
						selected: (count) => `${count} selected`,
					},
				}}
			>
				<AdsBulkActionBar onClear={() => undefined} selectedCount={2} />
			</AdsProvider>,
		);
		expect(screen.getByRole('group', { name: 'Bulk actions' })).toBeVisible();
		expect(screen.getByRole('button', { name: 'Clear selection' })).toBeVisible();
		expect(screen.getByRole('status')).toHaveTextContent('2 selected');
	});

	it('AdsFilterBar usa labels e locale do provider nos chips de data', () => {
		render(
			<AdsProvider labels={{ filterBar: { clearAll: 'Clear filters' } }} locale="en-US">
				<AdsFilterBar
					filters={[{ id: 'data', label: 'Date', type: 'date' }]}
					onChange={() => undefined}
					value={{ data: '2026-01-15' }}
				/>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Clear filters' })).toBeVisible();
		expect(screen.getByText(/1\/15\/2026/)).toBeVisible();
	});

	it('AdsFilterBar sem provider mantém locale pt-BR nos chips', () => {
		render(
			<AdsFilterBar
				filters={[{ id: 'data', label: 'Data', type: 'date' }]}
				onChange={() => undefined}
				value={{ data: '2026-01-15' }}
			/>,
		);
		expect(screen.getByText(/15\/01\/2026/)).toBeVisible();
		expect(screen.getByRole('button', { name: 'Limpar filtros' })).toBeVisible();
	});

	it('AdsNotificationCenter usa labels e locale do provider; prop local de locale vence', () => {
		const notifications = [
			{
				id: 'n1',
				read: false,
				timestamp: '2026-01-15T12:00:00Z',
				title: 'Deploy concluído',
			},
		];
		const { rerender } = render(
			<AdsProvider
				labels={{
					notificationCenter: {
						title: 'Notifications',
						trigger: 'Notifications',
						triggerWithCount: (count) => `Notifications, ${count} unread`,
					},
				}}
				locale="en-US"
			>
				<AdsNotificationCenter defaultOpen notifications={notifications} />
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: /Notifications/ })).toBeVisible();
		expect(screen.getByText(/Jan 15, 2026/)).toBeVisible();

		rerender(
			<AdsProvider locale="en-US">
				<AdsNotificationCenter defaultOpen locale="pt-BR" notifications={notifications} />
			</AdsProvider>,
		);
		expect(screen.getByText(/15 de jan\. de 2026/)).toBeVisible();
	});

	it('AdsOrganizationSwitcher usa labels do provider', () => {
		render(
			<AdsProvider labels={{ organizationSwitcher: { trigger: 'Current organization' } }}>
				<AdsOrganizationSwitcher organizations={[{ id: 'org-1', name: 'Acme' }]} value="org-1" />
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: /Current organization/ })).toBeVisible();
	});

	it('AdsSmartTable usa labels e density do provider; prop local vence', () => {
		interface Row {
			id: string;
			name: string;
		}
		const columns: AdsSmartTableColumn<Row>[] = [
			{ cell: (row) => row.name, id: 'name', label: 'Name' },
		];
		const { rerender } = render(
			<AdsProvider density="compact" labels={{ smartTable: { emptyTitle: 'No records found' } }}>
				<AdsSmartTable<Row>
					caption="Users"
					columns={columns}
					getRowId={(row) => row.id}
					rows={[]}
				/>
			</AdsProvider>,
		);
		expect(screen.getByText('No records found')).toBeVisible();
		expect(screen.getByRole('table')).toHaveAttribute('data-density', 'compact');

		rerender(
			<AdsProvider density="compact">
				<AdsSmartTable<Row>
					caption="Users"
					columns={columns}
					density="comfortable"
					getRowId={(row) => row.id}
					labels={{ emptyTitle: 'Vazio local' }}
					rows={[]}
				/>
			</AdsProvider>,
		);
		expect(screen.getByText('Vazio local')).toBeVisible();
		expect(screen.getByRole('table')).toHaveAttribute('data-density', 'comfortable');
	});

	it('AdsStepForm usa labels do provider', () => {
		render(
			<AdsProvider labels={{ stepForm: { next: 'Continue', stepsLabel: 'Steps' } }}>
				<AdsStepForm
					activeStepId="dados"
					onActiveStepChange={() => undefined}
					onSubmit={() => undefined}
					steps={[
						{ content: <p>Dados</p>, id: 'dados', label: 'Dados' },
						{ content: <p>Revisão</p>, id: 'revisao', label: 'Revisão' },
					]}
				/>
			</AdsProvider>,
		);
		expect(screen.getByRole('button', { name: 'Continue' })).toBeVisible();
		expect(screen.getByRole('list', { name: 'Steps' })).toBeVisible();
	});
});
