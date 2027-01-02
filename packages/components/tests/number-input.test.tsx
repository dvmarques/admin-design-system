import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AdsProvider } from '../src/ads-provider';
import { AdsField } from '../src/field';
import { AdsNumberInput } from '../src/number-input';

const NBSP = '\u00a0';

describe('AdsNumberInput', () => {
	it('formata moeda BRL por padrão de locale e edita sem símbolo ao focar', async () => {
		const user = userEvent.setup();
		render(<AdsNumberInput aria-label="Valor" defaultValue={1234.5} format="currency" />);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		expect(input).toHaveValue(`R$${NBSP}1.234,50`);
		expect(input).toHaveAttribute('aria-valuenow', '1234.5');
		expect(input).toHaveAttribute('aria-valuetext', `R$${NBSP}1.234,50`);
		expect(input).toHaveAttribute('inputmode', 'decimal');

		await user.click(input);
		expect(input).toHaveValue('1234,50');
		await user.clear(input);
		await user.type(input, '2500,75');
		await user.tab();
		expect(input).toHaveValue(`R$${NBSP}2.500,75`);
	});

	it('emite valor numérico ao digitar e null ao esvaziar', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(
			<AdsNumberInput aria-label="Quantidade" format="integer" onValueChange={onValueChange} />,
		);
		const input = screen.getByRole('spinbutton', { name: 'Quantidade' });
		expect(input).toHaveAttribute('inputmode', 'numeric');
		await user.type(input, '42');
		expect(onValueChange).toHaveBeenLastCalledWith(42);
		await user.clear(input);
		expect(onValueChange).toHaveBeenLastCalledWith(null);
		await user.tab();
		expect(input).toHaveValue('');
	});

	it('aceita colagem com símbolo, milhar e espaços', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(<AdsNumberInput aria-label="Valor" format="currency" onValueChange={onValueChange} />);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(input);
		await user.paste(`R$ 1.234.567,89`);
		expect(onValueChange).toHaveBeenLastCalledWith(1234567.89);
		await user.tab();
		expect(input).toHaveValue(`R$${NBSP}1.234.567,89`);
	});

	it('aceita ponto como decimal quando não é agrupamento válido e vírgula em en-US', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(<AdsNumberInput aria-label="Valor" onValueChange={onValueChange} />);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.type(input, '1234.56');
		expect(onValueChange).toHaveBeenLastCalledWith(1234.56);
		await user.tab();
		expect(input).toHaveValue('1.234,56');
	});

	it('percentual usa fração: 0.15 exibe 15% e digitar 20 emite 0.2', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(
			<AdsNumberInput
				aria-label="Desconto"
				defaultValue={0.15}
				format="percent"
				maximumFractionDigits={1}
				minimumFractionDigits={1}
				onValueChange={onValueChange}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Desconto' });
		expect(input).toHaveValue('15,0%');
		await user.click(input);
		expect(input).toHaveValue('15,0');
		await user.clear(input);
		await user.type(input, '20,5');
		expect(onValueChange).toHaveBeenLastCalledWith(0.205);
		await user.tab();
		expect(input).toHaveValue('20,5%');
	});

	it('arredonda e limita a min/max no commit, sem limitar a digitação', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(
			<AdsNumberInput
				aria-label="Valor"
				format="currency"
				max={100}
				min={0}
				onValueChange={onValueChange}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.type(input, '150,999');
		expect(onValueChange).toHaveBeenLastCalledWith(150.999);
		await user.tab();
		expect(onValueChange).toHaveBeenLastCalledWith(100);
		expect(input).toHaveValue(`R$${NBSP}100,00`);
		expect(input).toHaveAttribute('aria-valuemin', '0');
		expect(input).toHaveAttribute('aria-valuemax', '100');
	});

	it('allowNegative=false limita o commit a zero e negativos são aceitos por padrão', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { rerender } = render(
			<AdsNumberInput aria-label="Saldo" onValueChange={onValueChange} />,
		);
		let input = screen.getByRole('spinbutton', { name: 'Saldo' });
		await user.type(input, '-25,5');
		expect(onValueChange).toHaveBeenLastCalledWith(-25.5);
		await user.tab();
		expect(input).toHaveValue('-25,5');

		rerender(
			<AdsNumberInput allowNegative={false} aria-label="Saldo" onValueChange={onValueChange} />,
		);
		input = screen.getByRole('spinbutton', { name: 'Saldo' });
		await user.click(input);
		await user.clear(input);
		await user.type(input, '-10');
		await user.tab();
		expect(onValueChange).toHaveBeenLastCalledWith(0);
		expect(input).toHaveValue('0');
	});

	it('texto inválido marca aria-invalid e o blur restaura o valor anterior', async () => {
		const user = userEvent.setup();
		render(<AdsNumberInput aria-label="Valor" defaultValue={10} />);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(input);
		await user.clear(input);
		await user.type(input, 'abc');
		expect(input).toHaveAttribute('aria-invalid', 'true');
		await user.tab();
		expect(input).toHaveValue('10');
		expect(input).not.toHaveAttribute('aria-invalid', 'true');
	});

	it('setas aplicam step (Shift ×10) e Enter commita mantendo o foco', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(
			<AdsNumberInput
				aria-label="Valor"
				defaultValue={10}
				format="currency"
				onValueChange={onValueChange}
				step={0.5}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(input);
		await user.keyboard('{ArrowUp}');
		expect(onValueChange).toHaveBeenLastCalledWith(10.5);
		await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
		expect(onValueChange).toHaveBeenLastCalledWith(5.5);
		await user.clear(input);
		await user.type(input, '7,777{Enter}');
		expect(onValueChange).toHaveBeenLastCalledWith(7.78);
		expect(input).toHaveFocus();
		expect(input).toHaveValue('7,78');
	});

	it('controlado: exibe a prop e não muda sozinho', async () => {
		const user = userEvent.setup();
		function Controlled() {
			const [value, setValue] = useState<number | null>(5);
			return (
				<>
					<AdsNumberInput aria-label="Valor" onValueChange={setValue} value={value} />
					<button onClick={() => setValue(99)} type="button">
						Definir 99
					</button>
				</>
			);
		}
		render(<Controlled />);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(screen.getByRole('button', { name: 'Definir 99' }));
		expect(input).toHaveValue('99');
	});

	it('locale da prop vence o AdsProvider, que vence o padrão pt-BR', () => {
		render(
			<AdsProvider locale="en-US">
				<AdsNumberInput aria-label="Provider" defaultValue={1234.5} format="currency" />
				<AdsNumberInput aria-label="Local" defaultValue={1234.5} format="currency" locale="pt-BR" />
			</AdsProvider>,
		);
		expect(screen.getByRole('spinbutton', { name: 'Provider' })).toHaveValue('R$1,234.50');
		expect(screen.getByRole('spinbutton', { name: 'Local' })).toHaveValue(`R$${NBSP}1.234,50`);
	});

	it('integra com AdsField (label, descrição, erro) e envia valor bruto pelo name', () => {
		const { container } = render(
			<AdsField
				description="Em reais"
				error="Valor obrigatório"
				label="Preço"
				validationState="error"
			>
				<AdsNumberInput defaultValue={12.5} format="currency" name="preco" required />
			</AdsField>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Preço' });
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(input.getAttribute('aria-describedby')).toContain('-description');
		expect(input.getAttribute('aria-describedby')).toContain('-error');
		expect(container.querySelector('input[name="preco"]')).toHaveValue('12.5');
	});

	it('disabled e readOnly bloqueiam edição e setas', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(
			<>
				<AdsNumberInput aria-label="Desabilitado" defaultValue={1} disabled />
				<AdsNumberInput
					aria-label="Somente leitura"
					defaultValue={2}
					onValueChange={onValueChange}
					readOnly
				/>
			</>,
		);
		expect(screen.getByRole('spinbutton', { name: 'Desabilitado' })).toBeDisabled();
		const readOnly = screen.getByRole('spinbutton', { name: 'Somente leitura' });
		await user.click(readOnly);
		await user.keyboard('{ArrowUp}');
		expect(onValueChange).not.toHaveBeenCalled();
		expect(readOnly).toHaveValue('2');
	});

	it('ref aponta para o input nativo, inclusive ref={undefined}', () => {
		const ref = { current: null as HTMLInputElement | null };
		render(
			<>
				<AdsNumberInput aria-label="Com ref" ref={ref} />
				<AdsNumberInput aria-label="Sem ref" ref={undefined} />
			</>,
		);
		expect(ref.current).toBe(screen.getByRole('spinbutton', { name: 'Com ref' }));
	});

	it('reset nativo do formulário restaura o defaultValue', async () => {
		const user = userEvent.setup();
		render(
			<form>
				<AdsNumberInput aria-label="Valor" defaultValue={10} format="currency" />
				<button type="reset">Limpar</button>
			</form>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(input);
		await user.clear(input);
		await user.type(input, '99');
		await user.click(screen.getByRole('button', { name: 'Limpar' }));
		expect(input).toHaveValue(`R$${NBSP}10,00`);
	});

	it('rejeita caracteres inválidos sem conversão silenciosa', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { container } = render(
			<AdsNumberInput
				aria-label="Valor"
				defaultValue={10}
				format="currency"
				name="valor"
				onValueChange={onValueChange}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(input);
		await user.clear(input);
		await user.paste('abc123');
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(onValueChange).not.toHaveBeenCalledWith(123);
		await user.tab();
		expect(input).toHaveValue(`R$${NBSP}10,00`);
		expect(container.querySelector('input[name="valor"]')).toHaveValue('10');

		// Símbolo de outra moeda também não é removido em silêncio.
		await user.click(input);
		await user.clear(input);
		await user.paste('$ 123,45');
		expect(input).toHaveAttribute('aria-invalid', 'true');
		await user.tab();
		expect(input).toHaveValue(`R$${NBSP}10,00`);
	});

	it('valida quantidade e posição dos separadores, com precedência do agrupamento', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(<AdsNumberInput aria-label="Valor" onValueChange={onValueChange} />);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });

		// Decimal do locale repetido é inválido: nenhum segmento é descartado.
		await user.click(input);
		await user.paste('1,2,3');
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(onValueChange).not.toHaveBeenCalled();

		// Agrupamento válido do locale vence: 1.234 em pt-BR é milhar.
		await user.clear(input);
		await user.paste('1.234');
		expect(input).not.toHaveAttribute('aria-invalid', 'true');
		expect(onValueChange).toHaveBeenLastCalledWith(1234);
		await user.clear(input);
		await user.paste('1.234.567');
		expect(onValueChange).toHaveBeenLastCalledWith(1234567);

		// Agrupamento inválido com separador repetido também é rejeitado.
		await user.clear(input);
		await user.paste('1.23.456');
		expect(input).toHaveAttribute('aria-invalid', 'true');
		await user.tab();
		// Restaura o valor de quando o campo ganhou foco (vazio), não o último válido.
		expect(input).toHaveValue('');
	});

	it('Enter após entrada inválida restaura texto, valor e campo oculto em concordância', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { container } = render(
			<AdsNumberInput
				aria-label="Valor"
				defaultValue={10}
				name="valor"
				onValueChange={onValueChange}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(input);
		await user.clear(input);
		await user.type(input, '20');
		expect(onValueChange).toHaveBeenLastCalledWith(20);
		await user.clear(input);
		await user.type(input, 'abc{Enter}');
		// Volta ao valor do foco (10), não ao último válido digitado (20).
		expect(onValueChange).toHaveBeenLastCalledWith(10);
		expect(input).toHaveValue('10');
		expect(container.querySelector('input[name="valor"]')).toHaveValue('10');
		await user.tab();
		expect(input).toHaveValue('10');
		expect(container.querySelector('input[name="valor"]')).toHaveValue('10');
	});

	it('valores muito pequenos e grandes não viram NaN no commit nem no formulário', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { container } = render(
			<AdsNumberInput
				aria-label="Medida"
				maximumFractionDigits={7}
				name="medida"
				onValueChange={onValueChange}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Medida' });
		await user.type(input, '0,0000001');
		await user.tab();
		expect(onValueChange).toHaveBeenLastCalledWith(0.0000001);
		expect(container.querySelector('input[name="medida"]')).toHaveValue('1e-7');
		expect(input).toHaveValue('0,0000001');

		await user.click(input);
		await user.clear(input);
		await user.paste('12345678901234567890,12');
		await user.tab();
		const hidden = container.querySelector('input[name="medida"]');
		expect(hidden).not.toHaveValue('NaN');
		expect(Number(hidden?.getAttribute('value'))).toBeGreaterThan(1e19);
	});

	it('empates de arredondamento vão para longe de zero, como o Intl', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { container } = render(
			<AdsNumberInput
				aria-label="Valor"
				format="currency"
				name="valor"
				onValueChange={onValueChange}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.type(input, '1,005');
		await user.tab();
		expect(onValueChange).toHaveBeenLastCalledWith(1.01);
		expect(input).toHaveValue(`R$${NBSP}1,01`);
		expect(container.querySelector('input[name="valor"]')).toHaveValue('1.01');

		await user.click(input);
		await user.clear(input);
		await user.type(input, '-1,005');
		await user.tab();
		expect(onValueChange).toHaveBeenLastCalledWith(-1.01);
		expect(input).toHaveValue(`-R$${NBSP}1,01`);
		expect(container.querySelector('input[name="valor"]')).toHaveValue('-1.01');
	});

	it('formatos com zero casas usam separadores reais do locale (integer e percent)', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { rerender } = render(
			<AdsNumberInput aria-label="Quantidade" format="integer" onValueChange={onValueChange} />,
		);
		const input = screen.getByRole('spinbutton', { name: 'Quantidade' });

		// pt-BR: 1.234 é agrupamento (1234), não decimal — mesmo sem casas decimais.
		await user.click(input);
		await user.paste('1.234');
		expect(onValueChange).toHaveBeenLastCalledWith(1234);
		await user.tab();
		expect(input).toHaveValue('1.234');

		// Decimal alternativo fora de agrupamento válido continua aceito e arredonda.
		await user.click(input);
		await user.clear(input);
		await user.paste('1234.56');
		expect(onValueChange).toHaveBeenLastCalledWith(1234.56);
		await user.tab();
		expect(onValueChange).toHaveBeenLastCalledWith(1235);

		// Percentual pt-BR sem casas: 1.234% é 1234 pontos = fração 12,34.
		rerender(<AdsNumberInput aria-label="Taxa" format="percent" onValueChange={onValueChange} />);
		const percent = screen.getByRole('spinbutton', { name: 'Taxa' });
		await user.click(percent);
		await user.clear(percent);
		await user.paste('1.234%');
		expect(onValueChange).toHaveBeenLastCalledWith(12.34);
		await user.tab();
		expect(percent).toHaveValue('1.234%');

		// Decimal alternativo no percentual: 12.34 em pt-BR são 12,34 pontos.
		await user.click(percent);
		await user.clear(percent);
		await user.paste('12.34');
		expect(onValueChange).toHaveBeenLastCalledWith(0.1234);

		// en-US: 1,234 é agrupamento; 1,234% idem; decimal alternativo com vírgula.
		rerender(
			<AdsNumberInput
				aria-label="Quantity"
				format="integer"
				locale="en-US"
				onValueChange={onValueChange}
			/>,
		);
		const quantity = screen.getByRole('spinbutton', { name: 'Quantity' });
		await user.click(quantity);
		await user.clear(quantity);
		await user.paste('1,234');
		expect(onValueChange).toHaveBeenLastCalledWith(1234);
		await user.clear(quantity);
		await user.paste('1234,56');
		expect(onValueChange).toHaveBeenLastCalledWith(1234.56);

		rerender(
			<AdsNumberInput
				aria-label="Rate"
				format="percent"
				locale="en-US"
				onValueChange={onValueChange}
			/>,
		);
		const rate = screen.getByRole('spinbutton', { name: 'Rate' });
		await user.click(rate);
		await user.clear(rate);
		await user.paste('1,234%');
		expect(onValueChange).toHaveBeenLastCalledWith(12.34);
		await user.tab();
		expect(rate).toHaveValue('1,234%');
	});

	it('propaga form ao campo oculto para formulário externo', () => {
		const { container } = render(
			<>
				<form id="externo" />
				<AdsNumberInput
					aria-label="Valor"
					defaultValue={12.5}
					form="externo"
					format="currency"
					name="preco"
				/>
			</>,
		);
		const form = container.querySelector('form');
		expect(form).not.toBeNull();
		expect(new FormData(form as HTMLFormElement).get('preco')).toBe('12.5');
	});

	it('sinais alternativos, código da moeda e agrupamento com espaço', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { rerender } = render(
			<AdsNumberInput aria-label="Valor" format="currency" onValueChange={onValueChange} />,
		);
		const input = screen.getByRole('spinbutton', { name: 'Valor' });
		await user.click(input);

		// Parênteses contábeis, sinal sufixo e sinal positivo explícito.
		await user.paste('(1.234,56)');
		expect(onValueChange).toHaveBeenLastCalledWith(-1234.56);
		await user.clear(input);
		await user.paste('250,75-');
		expect(onValueChange).toHaveBeenLastCalledWith(-250.75);
		await user.clear(input);
		await user.paste('+42,5');
		expect(onValueChange).toHaveBeenLastCalledWith(42.5);

		// Código ISO nas bordas e símbolo no fim.
		await user.clear(input);
		await user.paste('BRL 99,90');
		expect(onValueChange).toHaveBeenLastCalledWith(99.9);
		await user.clear(input);
		await user.paste('88,80 BRL');
		expect(onValueChange).toHaveBeenLastCalledWith(88.8);
		await user.clear(input);
		await user.paste('77,70 R$');
		expect(onValueChange).toHaveBeenLastCalledWith(77.7);

		// Sinal duplicado, parêntese desequilibrado e só símbolo são inválidos.
		for (const invalid of ['-(10,00)', '(10,00', 'R$', ',', '-'.repeat(400)]) {
			await user.clear(input);
			await user.paste(invalid);
			expect(input).toHaveAttribute('aria-invalid', 'true');
		}
		// Overflow para Infinity também é rejeitado, sem emitir.
		onValueChange.mockClear();
		await user.clear(input);
		await user.paste('9'.repeat(400));
		expect(input).toHaveAttribute('aria-invalid', 'true');
		expect(onValueChange).not.toHaveBeenCalled();

		// fr-FR agrupa com espaço estreito; colagem com espaços comuns é aceita.
		rerender(<AdsNumberInput aria-label="Montant" locale="fr-FR" onValueChange={onValueChange} />);
		const montant = screen.getByRole('spinbutton', { name: 'Montant' });
		await user.click(montant);
		await user.clear(montant);
		await user.paste('1 234 567,89');
		expect(onValueChange).toHaveBeenLastCalledWith(1234567.89);
	});

	it('código de moeda inválido cai para BRL e casas decimais são limitadas', async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { rerender } = render(
			<AdsNumberInput aria-label="Valor" currency="ZZ" format="currency" />,
		);
		expect(screen.getByRole('spinbutton', { name: 'Valor' })).toBeInTheDocument();

		rerender(
			<AdsNumberInput
				aria-label="Medida"
				maximumFractionDigits={Number.NaN}
				minimumFractionDigits={-2}
				onValueChange={onValueChange}
			/>,
		);
		const input = screen.getByRole('spinbutton', { name: 'Medida' });
		await user.type(input, '1,2345');
		await user.tab();
		expect(onValueChange).toHaveBeenLastCalledWith(1.235);

		rerender(
			<AdsNumberInput
				aria-label="Medida"
				maximumFractionDigits={0}
				onValueChange={onValueChange}
			/>,
		);
		await user.click(input);
		await user.clear(input);
		await user.paste('1.234');
		expect(onValueChange).toHaveBeenLastCalledWith(1234);
	});

	it.each(['light', 'dark'] as const)('sem violações axe no tema %s', async (theme) => {
		const { container } = render(
			<div data-theme={theme}>
				<AdsField description="Moeda, percentual e quantidade" label="Valor">
					<AdsNumberInput defaultValue={1234.5} format="currency" />
				</AdsField>
			</div>,
		);
		const results = await axe.run(container);
		expect(results.violations).toHaveLength(0);
	});
});
