import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { AdsBadge } from '../src/badge';
import { AdsButton } from '../src/button';
import { AdsDescriptionItem, AdsDescriptionList } from '../src/description-list';
import { AdsTimeline, AdsTimelineItem } from '../src/timeline';

describe('AdsDescriptionList', () => {
	it('renders label/value pairs with dl/dt/dd semantics', () => {
		const { container } = render(
			<AdsDescriptionList aria-label="Dados do cliente">
				<AdsDescriptionItem label="Nome">Cliente Exemplo</AdsDescriptionItem>
				<AdsDescriptionItem label="Status">
					<AdsBadge variant="success">Ativo</AdsBadge>
				</AdsDescriptionItem>
			</AdsDescriptionList>,
		);
		const list = container.querySelector('dl.ads-description-list');
		expect(list).not.toBeNull();
		expect([...container.querySelectorAll('dt')].map((node) => node.textContent)).toEqual([
			'Nome',
			'Status',
		]);
		expect(screen.getByText('Cliente Exemplo')).toBeVisible();
		expect(screen.getByText('Ativo')).toBeVisible();
	});

	it('shows the configurable empty value and per-item actions', () => {
		const onEdit = vi.fn();
		render(
			<AdsDescriptionList>
				<AdsDescriptionItem label="Telefone" />
				<AdsDescriptionItem
					actions={
						<AdsButton onClick={onEdit} size="sm" variant="ghost">
							Editar e-mail
						</AdsButton>
					}
					description="Usado para notificações"
					emptyValue="Não informado"
					label="E-mail"
				/>
			</AdsDescriptionList>,
		);
		expect(screen.getByText('—')).toBeVisible();
		expect(screen.getByText('Não informado')).toBeVisible();
		expect(screen.getByText('Usado para notificações')).toBeVisible();
		fireEvent.click(screen.getByRole('button', { name: 'Editar e-mail' }));
		expect(onEdit).toHaveBeenCalledOnce();
	});

	it('exposes density, columns, divided and full width as data attributes', () => {
		const { container } = render(
			<AdsDescriptionList columns={2} density="compact">
				<AdsDescriptionItem fullWidth label="Observações">
					Texto longo
				</AdsDescriptionItem>
			</AdsDescriptionList>,
		);
		const list = container.querySelector('dl');
		expect(list).toHaveAttribute('data-density', 'compact');
		expect(list).toHaveAttribute('data-columns', '2');
		expect(list).toHaveAttribute('data-divided', 'true');
		expect(container.querySelector('.ads-description-item')).toHaveAttribute(
			'data-full-width',
			'true',
		);
	});

	it('omits data-density without the prop so an ancestor can provide it', () => {
		const { container } = render(
			<div data-density="compact">
				<AdsDescriptionList>
					<AdsDescriptionItem label="Nome">Cliente</AdsDescriptionItem>
				</AdsDescriptionList>
			</div>,
		);
		expect(container.querySelector('dl')).not.toHaveAttribute('data-density');
	});
});

describe('AdsTimeline', () => {
	it('renders events as an ordered list with actor, badge and semantic timestamp', () => {
		render(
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
			</AdsTimeline>,
		);
		const list = screen.getByRole('list', { name: 'Histórico do registro' });
		expect(list.tagName).toBe('OL');
		expect(screen.getAllByRole('listitem')).toHaveLength(2);
		expect(screen.getByText(/Maria Silva/)).toBeVisible();
		expect(screen.getByText('MS')).toBeVisible();
		expect(screen.getByText('Aprovado')).toBeVisible();
		const time = screen.getByText('02/01/2027 às 09:41');
		expect(time.tagName).toBe('TIME');
		expect(time).toHaveAttribute('datetime', '2027-01-02T09:41:00-03:00');
		expect(screen.getByText('Motivo registrado na análise.')).toBeVisible();
	});

	it('uses icon or tone dot markers without an actor and supports actions', () => {
		const onView = vi.fn();
		const { container } = render(
			<AdsTimeline aria-label="Atividade">
				<AdsTimelineItem
					actions={
						<AdsButton onClick={onView} size="sm" variant="ghost">
							Ver diff
						</AdsButton>
					}
					icon={<span data-testid="marker-icon" />}
					title="Documento anexado"
				/>
				<AdsTimelineItem title="Sincronização concluída" tone="success" />
			</AdsTimeline>,
		);
		expect(screen.getByTestId('marker-icon')).toBeInTheDocument();
		const dot = container.querySelector('.ads-timeline-dot');
		expect(dot).not.toBeNull();
		expect(dot?.closest('.ads-timeline-marker')).toHaveAttribute('data-tone', 'success');
		expect(dot?.closest('[aria-hidden="true"]')).not.toBeNull();
		fireEvent.click(screen.getByRole('button', { name: 'Ver diff' }));
		expect(onView).toHaveBeenCalledOnce();
	});

	it('renders a localized timestamp as plain text without dateTime', () => {
		const { container } = render(
			<AdsTimeline aria-label="Atividade">
				<AdsTimelineItem timestamp="02/01/2027 às 09:41" title="Registro atualizado" />
				<AdsTimelineItem
					dateTime="2027-01-01T15:00:00-03:00"
					timestamp="01/01/2027 às 15:00"
					title="Registro criado"
				/>
			</AdsTimeline>,
		);
		const localized = screen.getByText('02/01/2027 às 09:41');
		expect(localized.tagName).toBe('SPAN');
		expect(localized).not.toHaveAttribute('datetime');
		const semantic = screen.getByText('01/01/2027 às 15:00');
		expect(semantic.tagName).toBe('TIME');
		expect(semantic).toHaveAttribute('datetime', '2027-01-01T15:00:00-03:00');
		expect(container.querySelectorAll('time')).toHaveLength(1);
	});

	it('derives avatar initials and accepts an explicit fallback', () => {
		render(
			<AdsTimeline aria-label="Atividade">
				<AdsTimelineItem actor={{ name: 'Ana' }} title="comentou" />
				<AdsTimelineItem actor={{ fallback: 'ZZ', name: 'Outra Pessoa' }} title="comentou" />
			</AdsTimeline>,
		);
		expect(screen.getByText('A')).toBeVisible();
		expect(screen.getByText('ZZ')).toBeVisible();
	});
});

describe('página de detalhe', () => {
	it('has no axe violations composing description list and timeline', async () => {
		const { container } = render(
			<main>
				<h1>Cliente Exemplo</h1>
				<AdsDescriptionList aria-label="Dados do cliente" columns={2}>
					<AdsDescriptionItem label="Nome">Cliente Exemplo</AdsDescriptionItem>
					<AdsDescriptionItem label="Status">
						<AdsBadge variant="success">Ativo</AdsBadge>
					</AdsDescriptionItem>
					<AdsDescriptionItem label="Telefone" />
				</AdsDescriptionList>
				<AdsTimeline aria-label="Histórico do registro">
					<AdsTimelineItem
						actor={{ name: 'Maria Silva' }}
						dateTime="2027-01-02T09:41:00-03:00"
						timestamp="02/01/2027 às 09:41"
						title="alterou o status"
					/>
					<AdsTimelineItem title="Registro criado" tone="primary" />
				</AdsTimeline>
			</main>,
		);
		const results = await axe.run(container);
		expect(results.violations).toEqual([]);
	});
});
