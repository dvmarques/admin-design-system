import { useEffect, useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AdsButton } from '../src/button';
import { AdsDialog, AdsDrawer } from '../src/overlay-dialog';
import { AdsPopover } from '../src/overlay-anchored';
import { AdsToast } from '../src/overlay-toast';
import { AdsToastProvider, useAdsToast, type AdsToastApi } from '../src/toast-provider';

let toast: AdsToastApi;

function Capture() {
	const api = useAdsToast();
	useEffect(() => {
		toast = api;
	});
	return null;
}

/** Dispara a tecla no elemento focado (borbulha até o listener do trap) e diz se foi assumida. */
function press(key: string, init: KeyboardEventInit = {}) {
	const target = document.activeElement instanceof HTMLElement ? document.activeElement : document;
	return !fireEvent.keyDown(target, { key, ...init });
}

interface FixtureProps {
	originVisible?: boolean;
	soloDismissible?: boolean;
	soloMessage?: React.ReactNode;
	soloOpen?: boolean;
	triggerDisabled?: boolean;
	triggerVisible?: boolean;
}

function Fixture({
	originVisible = true,
	soloDismissible = true,
	soloMessage = 'Toast solo',
	soloOpen = false,
	triggerDisabled = false,
	triggerVisible = true,
}: FixtureProps) {
	const api = useAdsToast();
	const [dialogOpen, setDialogOpen] = useState(false);
	const [solo, setSolo] = useState(soloOpen);
	const fire = (message: string) =>
		api.success(message, {
			action: { label: 'Desfazer', onAction: () => undefined },
			duration: null,
		});
	return (
		<>
			<Capture />
			{originVisible ? <AdsButton onClick={() => fire('Da página')}>Origem</AdsButton> : null}
			<AdsButton onClick={() => setDialogOpen(true)}>Abrir diálogo</AdsButton>
			<AdsDialog onOpenChange={setDialogOpen} open={dialogOpen} title="Modal">
				{triggerVisible ? (
					<AdsButton disabled={triggerDisabled} onClick={() => fire('Do diálogo')}>
						Disparar no diálogo
					</AdsButton>
				) : null}
				<AdsButton>Outro controle</AdsButton>
			</AdsDialog>
			<AdsToast dismissible={soloDismissible} onClose={() => setSolo(false)} open={solo}>
				{soloMessage}
			</AdsToast>
		</>
	);
}

function setup(props: FixtureProps = {}) {
	return render(
		<AdsToastProvider>
			<Fixture {...props} />
		</AdsToastProvider>,
	);
}

async function openDialog() {
	const opener = screen.getByRole('button', { name: 'Abrir diálogo' });
	opener.focus();
	fireEvent.click(opener);
	await screen.findByRole('dialog', { name: 'Modal' });
	// O foco inicial do modal também é reaplicado num timeout de 0 ms; espera ele passar.
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 0));
	});
	await waitFor(() => expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus());
}

function fireFromDialog() {
	const trigger = screen.getByRole('button', { name: 'Disparar no diálogo' });
	trigger.focus();
	fireEvent.click(trigger);
	return trigger;
}

describe('F6 entre modal e notificações', () => {
	it('F6 vai à ação do toast, Tab cicla nas notificações e Shift+F6 volta ao disparador', async () => {
		setup();
		await openDialog();
		const trigger = fireFromDialog();
		const action = screen.getByRole('button', { name: 'Desfazer' });
		const close = screen.getByRole('button', { name: 'Fechar notificação' });

		expect(press('F6')).toBe(true);
		expect(action).toHaveFocus();
		expect(press('Tab')).toBe(true);
		expect(close).toHaveFocus();
		// Tab dá a volta dentro das notificações, sem liberar para a página.
		expect(press('Tab')).toBe(true);
		expect(action).toHaveFocus();
		expect(press('Tab', { shiftKey: true })).toBe(true);
		expect(close).toHaveFocus();

		expect(press('F6', { shiftKey: true })).toBe(true);
		expect(trigger).toHaveFocus();
		// E F6 de novo volta às notificações; dispensar devolve o foco ao disparador no modal.
		expect(press('F6')).toBe(true);
		expect(action).toHaveFocus();
		fireEvent.click(action);
		expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
		expect(screen.getByRole('dialog', { name: 'Modal' })).toBeVisible();
	});

	it('Shift+F6 do modal também alcança o toast e F6 volta ao modal', async () => {
		setup();
		await openDialog();
		const trigger = fireFromDialog();
		expect(press('F6', { shiftKey: true })).toBe(true);
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		expect(press('F6')).toBe(true);
		expect(trigger).toHaveFocus();
	});

	it('fechar o toast pelo controle devolve o foco ao disparador dentro do modal', async () => {
		setup();
		await openDialog();
		const trigger = fireFromDialog();
		press('F6');
		press('Tab');
		const close = screen.getByRole('button', { name: 'Fechar notificação' });
		expect(close).toHaveFocus();
		fireEvent.click(close);
		expect(trigger).toHaveFocus();
	});

	it('sem modal, com modal sem toast ou com modificadores, o F6 não é interceptado', async () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		fireEvent.click(origin);
		expect(screen.getByRole('button', { name: 'Desfazer' })).toBeVisible();
		expect(press('F6')).toBe(false);
		expect(origin).toHaveFocus();

		await openDialog();
		// Toast da página existe: modificadores e composição continuam do navegador/IME.
		for (const init of [{ ctrlKey: true }, { altKey: true }, { metaKey: true }]) {
			expect(press('F6', init)).toBe(false);
		}
		expect(press('F6', { isComposing: true })).toBe(false);
		expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();
	});

	it('modal sem toast operável não intercepta o F6', async () => {
		setup();
		await openDialog();
		expect(press('F6')).toBe(false);
		expect(press('F6', { shiftKey: true })).toBe(false);
		expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();
	});

	it('F6 já tratado pelo consumidor não é assumido de novo', async () => {
		render(
			<AdsToastProvider>
				<Fixture />
			</AdsToastProvider>,
		);
		await openDialog();
		fireFromDialog();
		const trigger = screen.getByRole('button', { name: 'Disparar no diálogo' });
		trigger.addEventListener('keydown', (event) => event.preventDefault());
		expect(press('F6')).toBe(true);
		expect(trigger).toHaveFocus();
	});

	it('origem inerte: dispensar o toast volta ao elemento lembrado do modal', async () => {
		setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		fireEvent.click(origin);
		await openDialog();
		const other = screen.getByRole('button', { name: 'Outro controle' });
		other.focus();
		press('F6');
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		fireEvent.click(screen.getByRole('button', { name: 'Fechar notificação' }));
		expect(other).toHaveFocus();
		expect(screen.getByRole('dialog', { name: 'Modal' })).toBeVisible();
	});

	it('origem desconectada: dispensar o toast volta ao modal', async () => {
		const { rerender } = setup();
		const origin = screen.getByRole('button', { name: 'Origem' });
		origin.focus();
		fireEvent.click(origin);
		rerender(
			<AdsToastProvider>
				<Fixture originVisible={false} />
			</AdsToastProvider>,
		);
		expect(origin.isConnected).toBe(false);
		await openDialog();
		const other = screen.getByRole('button', { name: 'Outro controle' });
		other.focus();
		press('F6');
		fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
		expect(other).toHaveFocus();
	});

	it('elemento lembrado removido ou desabilitado: o retorno cai no primeiro controle do modal', async () => {
		const { rerender } = setup();
		await openDialog();
		fireFromDialog();
		press('F6');
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		rerender(
			<AdsToastProvider>
				<Fixture triggerVisible={false} />
			</AdsToastProvider>,
		);
		press('F6', { shiftKey: true });
		expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();

		// De novo, agora desabilitando o elemento lembrado.
		rerender(
			<AdsToastProvider>
				<Fixture />
			</AdsToastProvider>,
		);
		screen.getByRole('button', { name: 'Disparar no diálogo' }).focus();
		press('F6');
		rerender(
			<AdsToastProvider>
				<Fixture triggerDisabled />
			</AdsToastProvider>,
		);
		press('F6', { shiftKey: true });
		expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();
	});

	it('foco perdido no body com modal e toast: F6 retorna à camada modal', async () => {
		setup();
		await openDialog();
		const trigger = fireFromDialog();
		press('F6');
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		act(() => (document.activeElement as HTMLElement).blur());
		expect(document.activeElement).toBe(document.body);
		expect(press('F6')).toBe(true);
		expect(trigger).toHaveFocus();
	});

	it('duas regiões de notificação: F6 e Shift+F6 ciclam modal, pilha e toast solo', async () => {
		setup({ soloOpen: true });
		await openDialog();
		const trigger = fireFromDialog();
		const soloClose = screen
			.getAllByRole('button', { name: 'Fechar notificação' })
			.find((button) => button.closest('.ads-toast')?.textContent?.includes('Toast solo'))!;

		press('F6');
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		press('F6');
		expect(soloClose).toHaveFocus();
		press('F6');
		expect(trigger).toHaveFocus();
		press('F6', { shiftKey: true });
		expect(soloClose).toHaveFocus();
		press('F6', { shiftKey: true });
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		press('F6', { shiftKey: true });
		expect(trigger).toHaveFocus();
	});

	it('toast solo dispensado durante o modal devolve o foco ao modal', async () => {
		const onFocus = vi.fn();
		const onBlur = vi.fn();
		function SoloFixture() {
			const [open, setOpen] = useState(false);
			const [solo, setSolo] = useState(true);
			return (
				<>
					<AdsButton onClick={() => setOpen(true)}>Abrir diálogo</AdsButton>
					<AdsDialog onOpenChange={setOpen} open={open} title="Modal">
						<AdsButton>Dentro</AdsButton>
					</AdsDialog>
					<AdsToast onBlur={onBlur} onClose={() => setSolo(false)} onFocus={onFocus} open={solo}>
						Solo
					</AdsToast>
				</>
			);
		}
		render(<SoloFixture />);
		await openDialog();
		const inside = screen.getByRole('button', { name: 'Dentro' });
		inside.focus();
		press('F6');
		const close = screen.getByRole('button', { name: 'Fechar notificação' });
		expect(close).toHaveFocus();
		expect(onFocus).toHaveBeenCalled();
		// Voltar ao modal dispara o onBlur do consumidor; F6 retorna ao toast solo.
		press('F6', { shiftKey: true });
		expect(inside).toHaveFocus();
		expect(onBlur).toHaveBeenCalled();
		press('F6');
		expect(close).toHaveFocus();
		fireEvent.click(close);
		expect(inside).toHaveFocus();
	});

	it('toast solo sem controle elegível: F6 volta ao modal e Tab cai no trap', async () => {
		setup({
			soloDismissible: false,
			soloMessage: <span tabIndex={-1}>Só texto focável</span>,
			soloOpen: true,
		});
		await openDialog();
		const span = screen.getByText('Só texto focável');
		act(() => span.focus());
		expect(press('F6')).toBe(true);
		expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();
		act(() => span.focus());
		expect(press('Tab')).toBe(true);
		expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus();
	});

	it('remover o fechar focado do toast solo move o foco ao interativo da mensagem', async () => {
		const { rerender } = setup({
			soloMessage: <a href="/detalhes">Detalhes</a>,
			soloOpen: true,
		});
		await openDialog();
		press('F6');
		// Primeiro elegível da região: o link da mensagem vem antes do fechar no DOM.
		expect(screen.getByRole('link', { name: 'Detalhes' })).toHaveFocus();
		press('Tab');
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toHaveFocus();
		rerender(
			<AdsToastProvider>
				<Fixture soloDismissible={false} soloMessage={<a href="/detalhes">Detalhes</a>} soloOpen />
			</AdsToastProvider>,
		);
		expect(screen.getByRole('link', { name: 'Detalhes' })).toHaveFocus();
	});

	it('remover o fechar focado do toast solo ignora inelegíveis e foca o seguinte válido', () => {
		const message = (
			<>
				<button hidden type="button">
					Oculto
				</button>
				<div inert>
					<button type="button">Inerte</button>
				</div>
				<fieldset disabled>
					<button type="button">Desabilitado</button>
				</fieldset>
				<a href="/detalhes">Detalhes</a>
			</>
		);
		const { rerender } = setup({ soloMessage: message, soloOpen: true });
		act(() => screen.getByRole('button', { name: 'Fechar notificação' }).focus());
		rerender(
			<AdsToastProvider>
				<Fixture soloDismissible={false} soloMessage={message} soloOpen />
			</AdsToastProvider>,
		);
		expect(screen.getByRole('link', { name: 'Detalhes' })).toHaveFocus();
	});

	it('toast solo sem candidato elegível com modal aberto devolve o foco ao modal', async () => {
		const message = (
			<>
				<button hidden type="button">
					Oculto
				</button>
				<div inert>
					<button type="button">Inerte</button>
				</div>
				<fieldset disabled>
					<button type="button">Desabilitado</button>
				</fieldset>
			</>
		);
		const { rerender } = setup({ soloMessage: message, soloOpen: true });
		await openDialog();
		const other = screen.getByRole('button', { name: 'Outro controle' });
		other.focus();
		press('F6');
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toHaveFocus();
		rerender(
			<AdsToastProvider>
				<Fixture soloDismissible={false} soloMessage={message} soloOpen />
			</AdsToastProvider>,
		);
		expect(other).toHaveFocus();
		expect(screen.getByRole('dialog', { name: 'Modal' })).toBeVisible();
	});

	it('Tab a partir de elemento não elegível dentro do toast vai ao primeiro/último controle', async () => {
		setup();
		await openDialog();
		act(() => {
			toast.success(<span tabIndex={-1}>Mensagem</span>, {
				action: { label: 'Desfazer', onAction: () => undefined },
				duration: null,
			});
		});
		const span = document.querySelector<HTMLElement>('.ads-toast-message span[tabindex="-1"]')!;
		act(() => span.focus());
		press('Tab');
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		act(() => span.focus());
		press('Tab', { shiftKey: true });
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toHaveFocus();
	});

	it('modal sem controle elegível: F6 vai ao toast e volta ao painel', async () => {
		function BareFixture() {
			const [open, setOpen] = useState(false);
			return (
				<AdsToastProvider>
					<Capture />
					<AdsButton onClick={() => setOpen(true)}>Abrir diálogo</AdsButton>
					<AdsDialog onOpenChange={setOpen} open={open} showCloseButton={false} title="Modal">
						<p>Sem controles</p>
					</AdsDialog>
				</AdsToastProvider>
			);
		}
		render(<BareFixture />);
		act(() => toast.success('Aviso', { duration: null }));
		fireEvent.click(screen.getByRole('button', { name: 'Abrir diálogo' }));
		const panel = await screen.findByRole('dialog', { name: 'Modal' });
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect(panel).toHaveFocus();
		press('F6');
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toHaveFocus();
		press('F6', { shiftKey: true });
		expect(panel).toHaveFocus();
	});

	it('popup dentro do modal: F6 sai dele e o retorno volta ao popup aberto', async () => {
		function PopupFixture() {
			const [open, setOpen] = useState(false);
			const [popover, setPopover] = useState(false);
			return (
				<AdsToastProvider>
					<Capture />
					<AdsButton onClick={() => setOpen(true)}>Abrir diálogo</AdsButton>
					<AdsDialog onOpenChange={setOpen} open={open} title="Modal">
						<AdsPopover
							content={<AdsButton>Dentro do popover</AdsButton>}
							onOpenChange={setPopover}
							open={popover}
						>
							<AdsButton>Detalhes</AdsButton>
						</AdsPopover>
					</AdsDialog>
				</AdsToastProvider>
			);
		}
		render(<PopupFixture />);
		act(() => toast.success('Aviso', { duration: null }));
		await openDialog();
		fireEvent.click(screen.getByRole('button', { name: 'Detalhes' }));
		const popoverButton = await screen.findByRole('button', { name: 'Dentro do popover' });
		act(() => popoverButton.focus());
		press('F6');
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toHaveFocus();
		press('F6', { shiftKey: true });
		expect(popoverButton).toHaveFocus();
	});

	it('modal aninhado: só o superior governa o F6 e o retorno é para ele', async () => {
		function NestedFixture() {
			const [outer, setOuter] = useState(false);
			const [inner, setInner] = useState(false);
			return (
				<AdsToastProvider>
					<Capture />
					<AdsButton onClick={() => setOuter(true)}>Abrir externo</AdsButton>
					<AdsDialog onOpenChange={setOuter} open={outer} title="Externo">
						<AdsButton onClick={() => setInner(true)}>Abrir interno</AdsButton>
						<AdsDialog onOpenChange={setInner} open={inner} title="Interno">
							<AdsButton>Dentro do interno</AdsButton>
						</AdsDialog>
					</AdsDialog>
				</AdsToastProvider>
			);
		}
		render(<NestedFixture />);
		act(() => toast.success('Aviso', { duration: null }));
		fireEvent.click(screen.getByRole('button', { name: 'Abrir externo' }));
		await screen.findByRole('dialog', { name: 'Externo' });
		fireEvent.click(screen.getByRole('button', { name: 'Abrir interno' }));
		await screen.findByRole('dialog', { name: 'Interno' });
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		const inside = screen.getByRole('button', { name: 'Dentro do interno' });
		inside.focus();
		press('F6');
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toHaveFocus();
		press('F6', { shiftKey: true });
		expect(inside).toHaveFocus();
	});

	it('Escape nas notificações fecha o modal e devolve o foco a quem o abriu', async () => {
		setup();
		await openDialog();
		fireFromDialog();
		press('F6');
		expect(screen.getByRole('button', { name: 'Desfazer' })).toHaveFocus();
		press('Escape');
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
		expect(screen.getByRole('button', { name: 'Abrir diálogo' })).toHaveFocus();
	});

	it('drawer também alterna com as notificações por F6', async () => {
		function DrawerFixture() {
			const [open, setOpen] = useState(false);
			return (
				<AdsToastProvider>
					<Capture />
					<AdsButton onClick={() => setOpen(true)}>Abrir diálogo</AdsButton>
					<AdsDrawer onOpenChange={setOpen} open={open} title="Modal">
						<AdsButton>Dentro</AdsButton>
					</AdsDrawer>
				</AdsToastProvider>
			);
		}
		render(<DrawerFixture />);
		act(() => toast.success('Aviso', { duration: null }));
		await openDialog();
		const inside = screen.getByRole('button', { name: 'Dentro' });
		inside.focus();
		press('F6');
		expect(screen.getByRole('button', { name: 'Fechar notificação' })).toHaveFocus();
		press('F6', { shiftKey: true });
		expect(inside).toHaveFocus();
	});
});
