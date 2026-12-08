import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { createRef, StrictMode, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AdsField, AdsOTPInput } from '../src/index.js';

describe('AdsOTPInput', () => {
	it('tracks an external owner inserted after the input mounts', async () => {
		const fields = (show: boolean) => (
			<>
				<AdsOTPInput aria-label="OTP" defaultValue="0012" form="late-owner" name="otp" />
				{show ? <form id="late-owner" /> : null}
			</>
		);
		const { container, rerender } = render(fields(false));
		const input = screen.getByRole('textbox');
		fireEvent.change(input, { target: { value: '9876' } });
		rerender(fields(true));
		const form = container.querySelector('form')!;
		form.reset();
		await waitFor(() => expect(input).toHaveValue('0012'));
		expect(new FormData(form).get('otp')).toBe('0012');
	});

	it('renders a single accessible input and preserves leading zeros', () => {
		render(
			<AdsField description="Código fictício" label="Código">
				<AdsOTPInput defaultValue="0012" length={4} name="otp" required />
			</AdsField>,
		);
		const input = screen.getByRole('textbox', { name: 'Código' }) as HTMLInputElement;
		expect(input.value).toBe('0012');
		expect(input).toHaveAttribute('autocomplete', 'one-time-code');
		expect(input).toHaveAttribute('inputmode', 'numeric');
		expect(input).not.toHaveAttribute('maxlength');
		expect(input).toHaveAccessibleDescription(/Código fictício.*4 dígitos/);
		expect(input).toHaveAttribute('name', 'otp');
		expect(document.querySelectorAll('.ads-otp-input__slot')).toHaveLength(4);
		expect(document.querySelectorAll('input')).toHaveLength(1);
	});

	it('normalizes typing, complete paste, leading zeros, and does not double-complete', () => {
		const onChange = vi.fn();
		const onComplete = vi.fn();
		render(<AdsOTPInput aria-label="OTP" onChange={onChange} onComplete={onComplete} />);
		const input = screen.getByRole('textbox', { name: 'OTP' }) as HTMLInputElement;
		fireEvent.change(input, { target: { value: '00a12' } });
		expect(input.value).toBe('0012');
		expect(onChange).toHaveBeenLastCalledWith('0012');
		fireEvent.change(input, { target: { value: '001234' } });
		expect(input.value).toBe('001234');
		expect(onComplete).toHaveBeenCalledTimes(1);
		expect(onComplete).toHaveBeenLastCalledWith('001234');
		fireEvent.change(input, { target: { value: '001234x' } });
		expect(onComplete).toHaveBeenCalledTimes(1);
		fireEvent.change(input, { target: { value: '00123' } });
		fireEvent.change(input, { target: { value: '001234' } });
		expect(onComplete).toHaveBeenCalledTimes(2);
	});

	it('allows a controlled consumer to update and clear the value without callback echoes', () => {
		const onComplete = vi.fn();
		function Demo() {
			const [code, setCode] = useState('12');
			return (
				<>
					<AdsOTPInput
						aria-label="OTP"
						length={4}
						onChange={setCode}
						onComplete={onComplete}
						value={code}
					/>
					<button onClick={() => setCode('0099')} type="button">
						Definir
					</button>
					<button onClick={() => setCode('')} type="button">
						Limpar
					</button>
				</>
			);
		}
		render(<Demo />);
		const input = screen.getByRole('textbox', { name: 'OTP' }) as HTMLInputElement;
		fireEvent.change(input, { target: { value: '1234' } });
		expect(input.value).toBe('1234');
		expect(onComplete).toHaveBeenCalledTimes(1);
		fireEvent.click(screen.getByRole('button', { name: 'Definir' }));
		expect(input.value).toBe('0099');
		expect(onComplete).toHaveBeenCalledTimes(1);
		fireEvent.click(screen.getByRole('button', { name: 'Limpar' }));
		expect(input.value).toBe('');
	});

	it('keeps native keyboard, selection, ref and form submission', () => {
		const ref = createRef<HTMLInputElement>();
		render(
			<form>
				<AdsField label="Código">
					<AdsOTPInput defaultValue="1234" length={6} name="code" ref={ref} />
				</AdsField>
			</form>,
		);
		const input = screen.getByRole('textbox', { name: 'Código' }) as HTMLInputElement;
		input.focus();
		input.setSelectionRange(2, 2);
		fireEvent.select(input);
		expect(input.selectionStart).toBe(2);
		fireEvent.change(input, { target: { value: '124' } });
		expect(input.value).toBe('124');
		expect(ref.current).toBe(input);
		expect(new FormData(input.form!).get('code')).toBe('124');
	});

	it('restores the external form default without emitting edit or completion callbacks', async () => {
		const onChange = vi.fn();
		const onComplete = vi.fn();
		const { container } = render(
			<>
				<form id="otp-reset">
					<button type="reset">Restaurar</button>
				</form>
				<AdsOTPInput
					aria-label="OTP"
					defaultValue="0012"
					form="otp-reset"
					length={4}
					name="otp"
					onChange={onChange}
					onComplete={onComplete}
				/>
			</>,
		);
		const form = container.querySelector('form')!;
		const input = screen.getByRole('textbox', { name: 'OTP' });
		fireEvent.change(input, { target: { value: '9876' } });
		onChange.mockClear();
		onComplete.mockClear();
		fireEvent.click(screen.getByRole('button', { name: 'Restaurar' }));
		await waitFor(() => expect(input).toHaveValue('0012'));
		expect(new FormData(form).get('otp')).toBe('0012');
		expect(
			Array.from(container.querySelectorAll('.ads-otp-input__slot'))
				.map((slot) => slot.textContent)
				.join(''),
		).toBe('0012');
		expect(onChange).not.toHaveBeenCalled();
		expect(onComplete).not.toHaveBeenCalled();
	});

	it('does not apply a canceled reset to either mode', async () => {
		const onChange = vi.fn();
		const { container } = render(
			<form onReset={(event) => event.preventDefault()}>
				<AdsOTPInput aria-label="Livre" defaultValue="12" name="free" />
				<AdsOTPInput aria-label="Controlado" onChange={onChange} value="34" />
			</form>,
		);
		const input = screen.getByRole('textbox', { name: 'Livre' });
		fireEvent.change(input, { target: { value: '99' } });
		const form = container.querySelector('form')!;
		await act(async () => {
			form.reset();
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect(input).toHaveValue('99');
		expect(screen.getByRole('textbox', { name: 'Controlado' })).toHaveValue('34');
		expect(onChange).not.toHaveBeenCalled();
	});

	it('preserves the controlled value on an accepted reset', async () => {
		const onChange = vi.fn();
		const { container } = render(
			<form>
				<AdsOTPInput aria-label="OTP" name="otp" onChange={onChange} value="0034" />
			</form>,
		);
		const form = container.querySelector('form')!;
		await act(async () => {
			form.reset();
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect(screen.getByRole('textbox', { name: 'OTP' })).toHaveValue('0034');
		expect(new FormData(form).get('otp')).toBe('0034');
		expect(onChange).not.toHaveBeenCalled();
	});

	it('supports disabled, readOnly, error and different sizes', () => {
		render(
			<>
				<AdsField label="Erro" error="Código inválido" validationState="error">
					<AdsOTPInput length={4} size="sm" />
				</AdsField>
				<AdsOTPInput aria-label="Desabilitado" disabled />
				<AdsOTPInput aria-label="Leitura" defaultValue="123456" readOnly size="lg" />
			</>,
		);
		expect(screen.getByRole('textbox', { name: 'Erro' })).toHaveAttribute('aria-invalid', 'true');
		expect(screen.getByRole('textbox', { name: 'Erro' })).toHaveAccessibleDescription(/inválido/);
		expect(screen.getByRole('textbox', { name: 'Desabilitado' })).toBeDisabled();
		expect(screen.getByRole('textbox', { name: 'Leitura' })).toHaveAttribute('readonly');
		expect(screen.getByRole('textbox', { name: 'Leitura' })).toHaveValue('123456');
	});

	it('does not notify during initial render, StrictMode or SSR', () => {
		const onChange = vi.fn();
		const onComplete = vi.fn();
		render(
			<StrictMode>
				<AdsOTPInput
					aria-label="OTP"
					defaultValue="123456"
					onChange={onChange}
					onComplete={onComplete}
				/>
			</StrictMode>,
		);
		expect(onChange).not.toHaveBeenCalled();
		expect(onComplete).not.toHaveBeenCalled();
		expect(renderToString(<AdsOTPInput aria-label="OTP" defaultValue="1234" />)).toMatch(
			/autocomplete="one-time-code"/i,
		);
	});

	it('has no automatic accessibility violations when labeled and invalid', async () => {
		const { container } = render(
			<AdsField error="Código incorreto" label="Código de acesso" validationState="error">
				<AdsOTPInput length={6} />
			</AdsField>,
		);
		const result = await axe.run(container);
		expect(result.violations).toEqual([]);
	});
});
