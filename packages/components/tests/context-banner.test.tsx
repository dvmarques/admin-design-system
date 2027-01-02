import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { AdsContextBanner, AdsPermissionNotice } from '../src/context-banner';
import { AdsButton } from '../src/button';

describe('AdsContextBanner', () => {
	it('defaults to a non-dismissible warning banner that does not steal focus', () => {
		render(
			<>
				<button type="button">Antes</button>
				<AdsContextBanner title="Ambiente de homologação">
					Os dados exibidos não são reais.
				</AdsContextBanner>
			</>,
		);
		const banner = screen.getByRole('status');
		expect(banner).toHaveClass('ads-context-banner', 'w-full');
		expect(banner).toHaveAttribute('data-context-variant', 'warning');
		expect(banner).toHaveAttribute('data-variant', 'warning');
		expect(screen.getByText('Ambiente de homologação')).toBeVisible();
		expect(screen.getByText('Os dados exibidos não são reais.')).toBeVisible();
		expect(screen.queryByRole('button', { name: 'Fechar mensagem' })).not.toBeInTheDocument();
		expect(document.activeElement).toBe(document.body);
	});

	it.each([
		['info', 'status', 'info'],
		['warning', 'status', 'warning'],
		['danger', 'alert', 'error'],
	] as const)('maps %s to role %s and the AdsAlert %s tokens', (variant, role, alertVariant) => {
		render(
			<AdsContextBanner title="Contexto" variant={variant}>
				Descrição
			</AdsContextBanner>,
		);
		const banner = screen.getByRole(role);
		expect(banner).toHaveAttribute('data-context-variant', variant);
		expect(banner).toHaveAttribute('data-variant', alertVariant);
		expect(banner.querySelector('.ads-alert-icon')).not.toBeNull();
	});

	it('allows overriding the live-region role for purely persistent decoration', () => {
		render(
			<AdsContextBanner role="note" title="Somente leitura" variant="info">
				Você pode consultar, mas não alterar os registros.
			</AdsContextBanner>,
		);
		expect(screen.getByRole('note')).toHaveTextContent('Somente leitura');
		expect(screen.queryByRole('status')).not.toBeInTheDocument();
	});

	it('renders an optional action, for example leaving impersonation', () => {
		const onLeave = vi.fn();
		render(
			<AdsContextBanner
				actions={
					<AdsButton onClick={onLeave} size="sm" variant="secondary">
						Sair da impersonação
					</AdsButton>
				}
				title="Você está agindo como outra pessoa"
				variant="danger"
			>
				As ações serão registradas em nome da conta acessada.
			</AdsContextBanner>,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Sair da impersonação' }));
		expect(onLeave).toHaveBeenCalledOnce();
	});

	it('is dismissible only when opted in, uncontrolled and controlled', () => {
		const onClose = vi.fn();
		const { rerender } = render(
			<AdsContextBanner closeLabel="Ocultar aviso" dismissible onClose={onClose} title="Aviso">
				Texto
			</AdsContextBanner>,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Ocultar aviso' }));
		expect(onClose).toHaveBeenCalledOnce();
		expect(screen.queryByText('Texto')).not.toBeInTheDocument();

		rerender(
			<AdsContextBanner dismissible onClose={onClose} open title="Aviso">
				Texto
			</AdsContextBanner>,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Fechar mensagem' }));
		expect(onClose).toHaveBeenCalledTimes(2);
		// Controlled: stays visible until the consumer closes it.
		expect(screen.getByText('Texto')).toBeVisible();
		rerender(
			<AdsContextBanner dismissible open={false} title="Aviso">
				Texto
			</AdsContextBanner>,
		);
		expect(screen.queryByText('Texto')).not.toBeInTheDocument();
	});

	it('supports defaultOpen=false, custom icon, hidden icon and extra attributes', () => {
		const { rerender } = render(
			<AdsContextBanner defaultOpen={false} dismissible title="Oculto">
				Texto
			</AdsContextBanner>,
		);
		expect(screen.queryByText('Texto')).not.toBeInTheDocument();

		rerender(
			<AdsContextBanner
				key="custom"
				className="custom"
				data-testid="banner"
				icon={<span data-testid="custom-icon" />}
				title="Contexto"
			>
				Texto
			</AdsContextBanner>,
		);
		expect(screen.getByTestId('banner')).toHaveClass('ads-context-banner', 'custom');
		expect(screen.getByTestId('custom-icon')).toBeInTheDocument();

		rerender(
			<AdsContextBanner icon={null} key="no-icon" title="Contexto">
				Texto
			</AdsContextBanner>,
		);
		expect(screen.getByRole('status').querySelector('.ads-alert-icon')).toBeNull();
	});

	it('renders title-only and description-only banners', () => {
		const { rerender } = render(<AdsContextBanner title="Homologação" />);
		expect(screen.getByText('Homologação')).toBeVisible();
		rerender(<AdsContextBanner>Ambiente de homologação.</AdsContextBanner>);
		expect(screen.getByText('Ambiente de homologação.')).toBeVisible();
	});

	it.each(['light', 'dark'] as const)(
		'has no detectable accessibility violations with %s theme',
		async (theme) => {
			const { container } = render(
				<div data-theme={theme}>
					<AdsContextBanner title="Ambiente de homologação">
						Os dados exibidos não são reais.
					</AdsContextBanner>
					<AdsContextBanner
						actions={
							<AdsButton size="sm" variant="secondary">
								Sair
							</AdsButton>
						}
						title="Impersonação ativa"
						variant="danger"
					>
						Você está agindo como outra pessoa.
					</AdsContextBanner>
					<AdsPermissionNotice onRequestAccess={() => undefined} />
				</div>,
			);
			const result = await axe.run(container);
			expect(result.violations).toEqual([]);
		},
	);
});

describe('AdsPermissionNotice', () => {
	it('explains the blocked action and offers requesting access by default', () => {
		const onRequestAccess = vi.fn();
		render(<AdsPermissionNotice onRequestAccess={onRequestAccess} />);
		const notice = screen.getByRole('status');
		expect(notice).toHaveClass('ads-context-banner', 'ads-permission-notice');
		expect(notice).toHaveAttribute('data-context-variant', 'info');
		expect(screen.getByText('Sem permissão')).toBeVisible();
		expect(
			screen.getByText(
				'Você não tem permissão para realizar esta ação. Solicite acesso para continuar.',
			),
		).toBeVisible();
		fireEvent.click(screen.getByRole('button', { name: 'Solicitar acesso' }));
		expect(onRequestAccess).toHaveBeenCalledOnce();
		expect(screen.queryByRole('button', { name: 'Fechar mensagem' })).not.toBeInTheDocument();
	});

	it('omits the request button and the invitation when no handler is given', () => {
		render(
			<AdsPermissionNotice title="Aprovação restrita">
				Somente administradores podem aprovar pagamentos.
			</AdsPermissionNotice>,
		);
		expect(screen.getByText('Aprovação restrita')).toBeVisible();
		expect(screen.getByText('Somente administradores podem aprovar pagamentos.')).toBeVisible();
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});

	it('uses the shorter default explanation without a request handler', () => {
		render(<AdsPermissionNotice />);
		expect(screen.getByText('Você não tem permissão para realizar esta ação.')).toBeVisible();
	});

	it('supports custom labels, extra actions, variant and hidden title', () => {
		const onRequestAccess = vi.fn();
		render(
			<AdsPermissionNotice
				actions={<a href="#ajuda">Entender os perfis de acesso</a>}
				onRequestAccess={onRequestAccess}
				requestAccessLabel="Pedir acesso ao financeiro"
				title={null}
				variant="warning"
			>
				Você não pode aprovar pagamentos acima do seu limite.
			</AdsPermissionNotice>,
		);
		expect(screen.queryByText('Sem permissão')).not.toBeInTheDocument();
		expect(screen.getByRole('status')).toHaveAttribute('data-context-variant', 'warning');
		fireEvent.click(screen.getByRole('button', { name: 'Pedir acesso ao financeiro' }));
		expect(onRequestAccess).toHaveBeenCalledOnce();
		expect(screen.getByRole('link', { name: 'Entender os perfis de acesso' })).toHaveAttribute(
			'href',
			'#ajuda',
		);
	});
});
