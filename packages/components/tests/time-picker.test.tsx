import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AdsTimePicker } from '../src/time-picker';
import { AdsField } from '../src/field';

describe('AdsTimePicker', () => {
	it('restores the initial time without emitting a change on reset', async () => {
		const change = vi.fn();
		const { container } = render(
			<form>
				<AdsTimePicker defaultValue="09:30" name="hora" onValueChange={change} />
			</form>,
		);
		const hour = screen.getByRole('combobox', { name: 'Horas' });
		fireEvent.change(hour, { target: { value: '15' } });
		change.mockClear();
		const form = container.querySelector('form')!;
		form.reset();
		await waitFor(() => expect(new FormData(form).get('hora')).toBe('09:30'));
		expect(hour).toHaveValue('09');
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toHaveValue('30');
		expect(change).not.toHaveBeenCalled();
	});

	it('edita valor HH:mm em 24h e serializa exatamente um campo', () => {
		const change = vi.fn();
		const { container } = render(
			<form>
				<AdsTimePicker name="hora" onValueChange={change} />
			</form>,
		);
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '15' } });
		fireEvent.change(screen.getByRole('combobox', { name: 'Minutos' }), {
			target: { value: '30' },
		});
		expect(change).toHaveBeenLastCalledWith('15:30');
		expect(new FormData(container.querySelector('form')!).getAll('hora')).toEqual(['15:30']);
	});

	it('converte meia-noite e meio-dia em modo 12h sem alterar o contrato', () => {
		const change = vi.fn();
		render(<AdsTimePicker defaultValue="00:15" format="12h" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('12');
		expect(screen.getByRole('combobox', { name: 'Período' })).toHaveValue('AM');
		fireEvent.change(screen.getByRole('combobox', { name: 'Período' }), {
			target: { value: 'PM' },
		});
		expect(change).toHaveBeenLastCalledWith('12:15');
	});

	it('respeita passo e limites inclusivos, invalidando minutos fora da faixa', () => {
		const change = vi.fn();
		render(
			<AdsTimePicker
				defaultValue="09:30"
				min="09:15"
				max="10:30"
				minuteStep={15}
				onValueChange={change}
			/>,
		);
		const mins = screen.getByRole('combobox', { name: 'Minutos' });
		expect(mins.querySelector('option[value="10"]')).toBeDisabled();
		expect(mins.querySelector('option[value="15"]')).not.toBeDisabled();
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '10' } });
		expect(change).toHaveBeenLastCalledWith('10:30');
		expect(mins.querySelector('option[value="45"]')).toBeDisabled();
	});

	it('não comite valor até completar duas partes e limpa valor inválido', () => {
		const change = vi.fn();
		render(<AdsTimePicker defaultValue="12:30" min="12:00" max="13:00" onValueChange={change} />);
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '' } });
		expect(change).toHaveBeenLastCalledWith(null);
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '13' } });
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toHaveValue('');
		fireEvent.change(screen.getByRole('combobox', { name: 'Minutos' }), {
			target: { value: '00' },
		});
		expect(change).toHaveBeenLastCalledWith('13:00');
	});

	it('converte edição parcial ao alternar entre 24h e 12h', () => {
		const { rerender } = render(<AdsTimePicker />);
		const hours = () => screen.getByRole('combobox', { name: 'Horas' });
		fireEvent.change(hours(), { target: { value: '14' } });
		rerender(<AdsTimePicker format="12h" />);
		expect(hours()).toHaveValue('02');
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toHaveValue('');
		expect(screen.getByRole('combobox', { name: 'Período' })).toHaveValue('PM');
		fireEvent.change(hours(), { target: { value: '10' } });
		rerender(<AdsTimePicker format="24h" />);
		expect(hours()).toHaveValue('22');
		expect(screen.queryByRole('combobox', { name: 'Período' })).not.toBeInTheDocument();
	});

	it('atualiza a exibição não controlada ao alternar entre 24h e 12h', () => {
		const { rerender } = render(<AdsTimePicker defaultValue="14:30" />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('14');
		rerender(<AdsTimePicker defaultValue="14:30" format="12h" />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('02');
		expect(screen.getByRole('combobox', { name: 'Período' })).toHaveValue('PM');
	});

	it('preserva valor controlado se o pai não atualizar a prop', () => {
		const change = vi.fn();
		const { rerender } = render(<AdsTimePicker value="08:20" onValueChange={change} />);
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '09' } });
		expect(change).toHaveBeenLastCalledWith('09:20');
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('09');
		rerender(<AdsTimePicker value="08:20" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('09');
		rerender(<AdsTimePicker value="09:20" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('09');
	});

	it('mantém edição parcial controlada quando o pai ignora null ou aplica null', () => {
		const change = vi.fn();
		const { rerender } = render(
			<AdsTimePicker value="12:30" min="12:00" max="13:00" onValueChange={change} />,
		);
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '13' } });
		expect(change).toHaveBeenLastCalledWith(null);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('13');
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toHaveValue('');
		rerender(<AdsTimePicker value="12:30" min="12:00" max="13:00" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('13');
		fireEvent.change(screen.getByRole('combobox', { name: 'Minutos' }), {
			target: { value: '00' },
		});
		expect(change).toHaveBeenLastCalledWith('13:00');
	});

	it('preserva rascunho parcial controlado quando o pai aplica null', () => {
		const change = vi.fn();
		const { rerender } = render(
			<AdsTimePicker value="12:30" min="12:00" max="13:00" onValueChange={change} />,
		);
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '13' } });
		expect(change).toHaveBeenLastCalledWith(null);
		rerender(<AdsTimePicker value={null} min="12:00" max="13:00" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('13');
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toHaveValue('');
	});

	it('sincroniza valor externo controlado e alternância 12h/24h', () => {
		const change = vi.fn();
		const { rerender } = render(<AdsTimePicker value="14:30" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('14');
		rerender(<AdsTimePicker value="16:45" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('16');
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toHaveValue('45');
		rerender(<AdsTimePicker value="16:45" format="12h" onValueChange={change} />);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('04');
		expect(screen.getByRole('combobox', { name: 'Período' })).toHaveValue('PM');
	});

	it('mantém edição parcial controlada em 12h ao trocar só a hora', () => {
		const change = vi.fn();
		const { rerender } = render(
			<AdsTimePicker format="12h" max="01:30" min="00:00" value="00:30" onValueChange={change} />,
		);
		fireEvent.change(screen.getByRole('combobox', { name: 'Minutos' }), { target: { value: '' } });
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '01' } });
		expect(change).toHaveBeenLastCalledWith(null);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('01');
		expect(screen.getByRole('combobox', { name: 'Período' })).toHaveValue('AM');
		rerender(
			<AdsTimePicker format="12h" max="01:30" min="00:00" value="00:30" onValueChange={change} />,
		);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveValue('01');
		fireEvent.change(screen.getByRole('combobox', { name: 'Minutos' }), {
			target: { value: '00' },
		});
		expect(change).toHaveBeenLastCalledWith('01:00');
	});

	it.each([0, 61, 1.5])('invalida minuteStep %s e impede seleção', (minuteStep) => {
		const change = vi.fn();
		render(<AdsTimePicker defaultValue="12:30" minuteStep={minuteStep} onValueChange={change} />);
		const hour = screen.getByRole('combobox', { name: 'Horas' });
		const minute = screen.getByRole('combobox', { name: 'Minutos' });
		expect(hour).toHaveAttribute('aria-invalid', 'true');
		expect(hour.querySelector('option[value="12"]')).toBeDisabled();
		expect(minute.querySelector('option[value="30"]')).toBeDisabled();
		fireEvent.change(hour, { target: { value: '13' } });
		expect(hour).toHaveValue('');
		expect(change).toHaveBeenLastCalledWith(null);
	});

	it('invalida min maior que max e impede seleção', () => {
		const change = vi.fn();
		render(<AdsTimePicker defaultValue="12:30" min="13:00" max="12:00" onValueChange={change} />);
		const hour = screen.getByRole('combobox', { name: 'Horas' });
		expect(hour).toHaveAttribute('aria-invalid', 'true');
		expect(hour.querySelector('option[value="12"]')).toBeDisabled();
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toHaveValue('30');
		expect(
			screen.getByRole('combobox', { name: 'Minutos' }).querySelector('option[value="30"]'),
		).toBeDisabled();
		fireEvent.change(hour, { target: { value: '13' } });
		expect(hour).toHaveValue('');
		expect(change).toHaveBeenLastCalledWith(null);
	});

	it.each(['24h', '12h'] as const)('bloqueia a submissão nativa com required em %s', (format) => {
		const submit = vi.fn();
		const { container } = render(
			<form
				onSubmit={(event) => {
					event.preventDefault();
					submit(event.nativeEvent);
				}}
			>
				<AdsTimePicker format={format} required />
			</form>,
		);
		const form = container.querySelector('form')!;
		expect(screen.getByRole('combobox', { name: 'Horas' })).toBeRequired();
		expect(screen.getByRole('combobox', { name: 'Minutos' })).toBeRequired();
		form.requestSubmit();
		expect(submit).not.toHaveBeenCalled();
		fireEvent.change(screen.getByRole('combobox', { name: 'Horas' }), { target: { value: '09' } });
		fireEvent.change(screen.getByRole('combobox', { name: 'Minutos' }), {
			target: { value: '30' },
		});
		form.requestSubmit();
		expect(submit).toHaveBeenCalledOnce();
	});

	it('integra AdsField, required, estado disabled e descrição acessível', () => {
		render(
			<>
				<AdsField
					description="De 09:00 a 18:00"
					error="Obrigatório"
					label="Horário"
					validationState="error"
				>
					<AdsTimePicker required />
				</AdsField>
				<AdsTimePicker aria-label="Bloqueado" defaultValue="12:00" disabled />
			</>,
		);
		const hour = screen.getByRole('combobox', { name: 'Horário' });
		expect(hour).toBeRequired();
		expect(hour).toHaveAttribute('aria-invalid', 'true');
		expect(hour.getAttribute('aria-describedby')).toContain('-error');
		expect(screen.getAllByRole('combobox', { name: 'Minutos' })[0]).toHaveAttribute(
			'aria-invalid',
			'true',
		);
		expect(screen.getByRole('combobox', { name: 'Bloqueado' })).toBeDisabled();
	});

	it('assinala valores externos malformados e não os submete', () => {
		const { container } = render(
			<form>
				<AdsTimePicker value="25:93" name="horario" />
			</form>,
		);
		expect(screen.getByRole('combobox', { name: 'Horas' })).toHaveAttribute('aria-invalid', 'true');
		expect(new FormData(container.querySelector('form')!).get('horario')).toBe('');
	});

	it('renderiza no servidor sem tempo global e não cria campos adicionais com nome', () => {
		const html = renderToString(
			<AdsField label="Hora">
				<AdsTimePicker defaultValue="23:45" name="hora" />
			</AdsField>,
		);
		expect(html).toContain('ads-time-picker');
		expect(html).toContain('name="hora"');
		expect(html).toContain('value="23:45"');
	});

	it('não tem violações axe para os controles com label', async () => {
		const { container } = render(
			<AdsField label="Agendamento">
				<AdsTimePicker defaultValue="11:45" />
			</AdsField>,
		);
		const results = await axe.run(container);
		expect(results.violations).toHaveLength(0);
	});
});
