import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AdsFileUpload, type AdsFileRejection, type AdsFileSelection } from '../src/index.js';

const file = (name: string, type = 'text/csv', bytes = 4) =>
	new File([new Uint8Array(bytes)], name, { type });

const input = () => screen.getByLabelText('Arquivo de dados') as HTMLInputElement;

describe('AdsFileUpload', () => {
	it('restores the default file list on native reset without notifying edits', async () => {
		const initial = new File(['a'], 'initial.txt', { type: 'text/plain' });
		const onFilesChange = vi.fn();
		const { container } = render(
			<form>
				<AdsFileUpload defaultFiles={[initial]} onFilesChange={onFilesChange} />
			</form>,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Remover initial.txt' }));
		expect(screen.queryByText('initial.txt')).not.toBeInTheDocument();
		onFilesChange.mockClear();
		container.querySelector('form')!.reset();
		await waitFor(() => expect(screen.getByText('initial.txt')).toBeInTheDocument());
		expect(onFilesChange).not.toHaveBeenCalled();
	});

	async function expectVetoClearsOnNativeReset(controlled: boolean) {
		const initial = file('initial.csv');
		const sample = file('dados.csv');
		const onFilesChange = vi.fn();
		const onReject = vi.fn();
		const shouldAcceptSelection = vi.fn(() => false);
		const fields = (error?: string) => (
			<form>
				<AdsFileUpload
					{...(controlled ? { files: [initial] } : { defaultFiles: [initial] })}
					{...(error ? { error } : {})}
					label="Arquivo de dados"
					onFilesChange={onFilesChange}
					onReject={onReject}
					shouldAcceptSelection={shouldAcceptSelection}
				/>
				<button type="reset">Restaurar</button>
			</form>
		);
		const { container, rerender } = render(fields());
		const form = container.querySelector('form')!;
		fireEvent.change(input(), { target: { files: [sample] } });
		expect(screen.getByRole('alert')).toHaveTextContent('Seleção não aceita.');
		expect(input()).toHaveAttribute('aria-invalid', 'true');
		form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
		await act(async () => {
			form.reset();
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect(screen.getByRole('alert')).toHaveTextContent('Seleção não aceita.');
		fireEvent.click(screen.getByRole('button', { name: 'Restaurar' }));
		await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
		expect(input()).not.toHaveAttribute('aria-invalid');
		expect(screen.getByText('initial.csv')).toBeInTheDocument();
		fireEvent.change(input(), { target: { files: [sample] } });
		rerender(fields('Erro externo'));
		await act(async () => {
			form.reset();
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect(screen.getByRole('alert')).toHaveTextContent('Erro externo');
		rerender(fields());
		await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
		expect(onFilesChange).not.toHaveBeenCalled();
		expect(onReject).not.toHaveBeenCalled();
		expect(shouldAcceptSelection).toHaveBeenCalledTimes(2);
		shouldAcceptSelection.mockReturnValue(true);
		fireEvent.change(input(), { target: { files: [sample] } });
		expect(onFilesChange).toHaveBeenLastCalledWith([sample], 'select');
	}

	it('clears a veto on native reset when uncontrolled', async () => {
		await expectVetoClearsOnNativeReset(false);
	});

	it('clears a veto on native reset when controlled', async () => {
		await expectVetoClearsOnNativeReset(true);
	});

	it('selects, displays metadata, removes, clears and reselects the same file', () => {
		const onFilesChange = vi.fn();
		render(<AdsFileUpload label="Arquivo de dados" onFilesChange={onFilesChange} />);
		const sample = file('dados.csv');
		expect(screen.getByText('Nenhum arquivo selecionado')).toBeInTheDocument();
		fireEvent.change(input(), { target: { files: [sample] } });
		expect(screen.getByText('dados.csv')).toBeInTheDocument();
		expect(screen.getByText(/4 B/)).toBeInTheDocument();
		expect(onFilesChange).toHaveBeenLastCalledWith([sample], 'select');
		expect(input().value).toBe('');
		fireEvent.click(screen.getByRole('button', { name: 'Remover dados.csv' }));
		expect(onFilesChange).toHaveBeenLastCalledWith([], 'remove');
		fireEvent.change(input(), { target: { files: [sample] } });
		expect(onFilesChange).toHaveBeenCalledTimes(3);
		fireEvent.click(screen.getByRole('button', { name: 'Limpar seleção' }));
		expect(onFilesChange).toHaveBeenLastCalledWith([], 'clear');
	});

	it('rejects wrong extensions, MIME types, size and count, keeping valid files', () => {
		const onFilesChange = vi.fn();
		const onReject = vi.fn();
		render(
			<AdsFileUpload
				accept=".csv,application/json"
				label="Arquivo de dados"
				maxFiles={1}
				maxSizeBytes={10}
				multiple
				onFilesChange={onFilesChange}
				onReject={onReject}
			/>,
		);
		const good = file('dados.csv');
		fireEvent.change(input(), {
			target: {
				files: [
					file('ruim.txt', 'text/plain'),
					file('grande.csv', 'text/csv', 11),
					good,
					file('extra.json', 'application/json'),
				],
			},
		});
		expect(onFilesChange).toHaveBeenLastCalledWith([good], 'select');
		expect(onReject.mock.lastCall?.[0].map((item: { reason: string }) => item.reason)).toEqual([
			'type',
			'size',
			'count',
		]);
		expect(screen.getByRole('alert')).toHaveTextContent('ruim.txt');
		expect(screen.getByRole('alert')).toHaveTextContent('grande.csv');
		expect(screen.getByRole('alert')).toHaveTextContent('extra.json');
		expect(screen.getByRole('button', { name: 'Selecionar arquivos' })).toHaveAccessibleDescription(
			/tipo de arquivo não permitido/,
		);
		fireEvent.change(input(), {
			target: { files: [file('outro.exe', 'application/octet-stream')] },
		});
		expect(onFilesChange).toHaveBeenCalledTimes(1);
		expect(screen.getByText('dados.csv')).toBeInTheDocument();
	});

	it.each([false, true])('vetoes a mixed batch before commit (controlled: %s)', (controlled) => {
		const previous = file('anterior.xml', 'application/xml');
		const good = file('novo.xml', 'application/xml');
		const wrong = file('ruim.exe', 'application/octet-stream');
		const large = file('grande.xml', 'application/xml', 11);
		const extra = file('extra.xml', '');
		const onFilesChange = vi.fn();
		const onReject = vi.fn();
		const shouldAcceptSelection = vi.fn((selection: AdsFileSelection) => {
			expect(onFilesChange).not.toHaveBeenCalled();
			expect(onReject).toHaveBeenCalledTimes(selection.rejections.length ? 0 : 1);
			return selection.rejections.length === 0;
		});
		render(
			<AdsFileUpload
				{...(controlled ? { files: [previous] } : { defaultFiles: [previous] })}
				accept=".xml,application/xml"
				label="Arquivo de dados"
				maxFiles={1}
				maxSizeBytes={10}
				multiple
				onFilesChange={onFilesChange}
				onReject={onReject}
				shouldAcceptSelection={shouldAcceptSelection}
			/>,
		);
		fireEvent.change(input(), { target: { files: [wrong, good, large, extra] } });
		expect(shouldAcceptSelection).toHaveBeenCalledExactlyOnceWith({
			files: [wrong, good, large, extra],
			accepted: [good],
			rejections: [
				expect.objectContaining({ file: wrong, reason: 'type' }),
				expect.objectContaining({ file: large, reason: 'size' }),
				expect.objectContaining({ file: extra, reason: 'count' }),
			],
		});
		expect(onFilesChange).not.toHaveBeenCalled();
		const selection = shouldAcceptSelection.mock.lastCall?.[0];
		expect(onReject).toHaveBeenCalledExactlyOnceWith(selection?.rejections);
		expect(screen.getByText('anterior.xml')).toBeInTheDocument();
		expect(screen.queryByText('novo.xml')).not.toBeInTheDocument();
		expect(screen.getByRole('alert')).toHaveTextContent('extra.xml');
		expect(input()).toHaveAttribute('aria-invalid', 'true');
		expect(input().value).toBe('');
		fireEvent.change(input(), { target: { files: [good] } });
		expect(onFilesChange).toHaveBeenCalledExactlyOnceWith([good], 'select');
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
		expect(screen.getByText(controlled ? 'anterior.xml' : 'novo.xml')).toBeInTheDocument();
	});

	it('notifies validation for a fully rejected batch and keeps rejection feedback', () => {
		const shouldAcceptSelection = vi.fn();
		const onFilesChange = vi.fn();
		const onReject = vi.fn();
		render(
			<AdsFileUpload
				accept=".xml"
				label="Arquivo de dados"
				onFilesChange={onFilesChange}
				onReject={onReject}
				shouldAcceptSelection={shouldAcceptSelection}
			/>,
		);
		const invalid = file('dados.txt', '');
		fireEvent.change(input(), { target: { files: [invalid] } });
		expect(shouldAcceptSelection).toHaveBeenCalledExactlyOnceWith({
			files: [invalid],
			accepted: [],
			rejections: [expect.objectContaining({ file: invalid, reason: 'type' })],
		});
		expect(onFilesChange).not.toHaveBeenCalled();
		expect(onReject).toHaveBeenCalledTimes(1);
		expect(screen.getByRole('alert')).toHaveTextContent('dados.txt');
	});

	it.each([true, undefined])('keeps partial acceptance for return %s', (result) => {
		const good = file('dados.XML', '');
		const invalid = file('dados.txt', '');
		const onFilesChange = vi.fn();
		const onReject = vi.fn();
		const shouldAcceptSelection = vi.fn(() => result);
		render(
			<AdsFileUpload
				accept=".xml,application/xml,text/xml"
				label="Arquivo de dados"
				multiple
				onFilesChange={onFilesChange}
				onReject={onReject}
				shouldAcceptSelection={shouldAcceptSelection}
			/>,
		);
		fireEvent.change(input(), { target: { files: [good, invalid] } });
		expect(onFilesChange).toHaveBeenCalledExactlyOnceWith([good], 'select');
		expect(onReject).toHaveBeenCalledTimes(1);
		expect(screen.getByText('dados.XML')).toBeInTheDocument();
	});

	it('requires an explicit extension filter for XML files without MIME', () => {
		const onFilesChange = vi.fn();
		const onReject = vi.fn();
		render(
			<AdsFileUpload
				accept="application/xml,text/xml"
				label="Arquivo de dados"
				onFilesChange={onFilesChange}
				onReject={onReject}
			/>,
		);
		const sample = file('dados.xml', '');
		fireEvent.change(input(), { target: { files: [sample] } });
		expect(onFilesChange).not.toHaveBeenCalled();
		expect(onReject).toHaveBeenCalledExactlyOnceWith([
			expect.objectContaining({ file: sample, reason: 'type' }),
		]);
	});

	it.each([
		{
			label: 'error customizado',
			error: 'Lote recusado pela aplicação.',
			message: 'Lote recusado pela aplicação.',
		},
		{ label: 'mensagem padrão', error: undefined, message: 'Seleção não aceita.' },
	])('vetoes a valid selection without fabricating rejections ($label)', ({ error, message }) => {
		const onFilesChange = vi.fn();
		const onReject = vi.fn();
		const shouldAcceptSelection = vi.fn(() => false);
		render(
			<AdsFileUpload
				{...(error ? { error } : {})}
				label="Arquivo de dados"
				onFilesChange={onFilesChange}
				onReject={onReject}
				shouldAcceptSelection={shouldAcceptSelection}
			/>,
		);
		const sample = file('dados.csv');
		fireEvent.change(input(), { target: { files: [sample] } });
		expect(shouldAcceptSelection).toHaveBeenCalledExactlyOnceWith({
			files: [sample],
			accepted: [sample],
			rejections: [],
		});
		expect(onFilesChange).not.toHaveBeenCalled();
		expect(onReject).not.toHaveBeenCalled();
		expect(screen.getByRole('alert')).toHaveTextContent(message);
		expect(screen.getByText('Nenhum arquivo selecionado')).toBeInTheDocument();
	});

	it('shares rejection array identity between validation and onReject', () => {
		const onReject = vi.fn();
		const shouldAcceptSelection = vi.fn((selection: AdsFileSelection) => {
			expect(selection.rejections).toEqual([expect.objectContaining({ reason: 'type' })]);
			return false;
		});
		render(
			<AdsFileUpload
				accept=".csv"
				label="Arquivo de dados"
				onReject={onReject}
				shouldAcceptSelection={shouldAcceptSelection}
			/>,
		);
		const invalid = file('dados.txt', 'text/plain');
		fireEvent.change(input(), { target: { files: [invalid] } });
		const validationRejections = shouldAcceptSelection.mock.lastCall?.[0].rejections;
		expect(onReject).toHaveBeenCalledExactlyOnceWith(validationRejections);
		expect(onReject.mock.lastCall?.[0]).toBe(validationRejections);
	});

	it('passes defensive copies that isolate consumer mutation', () => {
		const shouldAcceptSelection = vi.fn((selection: AdsFileSelection) => {
			if (selection.rejections[0]) {
				(selection.rejections[0] as AdsFileRejection).message = 'mensagem alterada';
			}
			return true;
		});
		render(
			<AdsFileUpload
				accept=".csv"
				label="Arquivo de dados"
				multiple
				onFilesChange={vi.fn()}
				shouldAcceptSelection={shouldAcceptSelection}
			/>,
		);
		const good = file('dados.csv');
		const bad = file('dados.txt', 'text/plain');
		fireEvent.change(input(), { target: { files: [good, bad] } });
		expect(screen.getByText('dados.csv')).toBeInTheDocument();
		expect(screen.getByRole('alert')).toHaveTextContent('dados.txt');
		expect(screen.getByRole('alert')).not.toHaveTextContent('mensagem alterada');
	});

	it('keeps controlled value until consumer updates it', () => {
		const sample = file('dados.csv');
		const onFilesChange = vi.fn();
		const { rerender } = render(
			<AdsFileUpload files={[]} label="Arquivo de dados" onFilesChange={onFilesChange} />,
		);
		fireEvent.change(input(), { target: { files: [sample] } });
		expect(onFilesChange).toHaveBeenCalledWith([sample], 'select');
		expect(screen.queryByText('dados.csv')).not.toBeInTheDocument();
		rerender(
			<AdsFileUpload files={[sample]} label="Arquivo de dados" onFilesChange={onFilesChange} />,
		);
		expect(screen.getByText('dados.csv')).toBeInTheDocument();
	});

	it('does not change state when picker is cancelled', () => {
		const sample = file('dados.csv');
		const onFilesChange = vi.fn();
		const shouldAcceptSelection = vi.fn();
		render(
			<AdsFileUpload
				defaultFiles={[sample]}
				label="Arquivo de dados"
				onFilesChange={onFilesChange}
				shouldAcceptSelection={shouldAcceptSelection}
			/>,
		);
		fireEvent.change(input(), { target: { files: [] } });
		expect(onFilesChange).not.toHaveBeenCalled();
		expect(shouldAcceptSelection).not.toHaveBeenCalled();
		expect(screen.getByText('dados.csv')).toBeInTheDocument();
	});

	it.each([{ disabled: true }, { isLoading: true }])(
		'blocks selection and removal for %o',
		(props) => {
			const onFilesChange = vi.fn();
			const shouldAcceptSelection = vi.fn();
			render(
				<AdsFileUpload
					{...props}
					defaultFiles={[file('dados.csv')]}
					label="Arquivo de dados"
					onFilesChange={onFilesChange}
					shouldAcceptSelection={shouldAcceptSelection}
				/>,
			);
			expect(input()).toBeDisabled();
			expect(screen.getByRole('button', { name: 'Selecionar arquivo' })).toBeDisabled();
			expect(screen.getByRole('button', { name: 'Remover dados.csv' })).toBeDisabled();
			fireEvent.change(input(), { target: { files: [file('outro.csv')] } });
			expect(onFilesChange).not.toHaveBeenCalled();
			expect(shouldAcceptSelection).not.toHaveBeenCalled();
			if (props.isLoading) expect(screen.getByText('Enviando arquivos...')).toBeInTheDocument();
		},
	);

	it('preserves native picker ref and server rendering', () => {
		const ref = createRef<HTMLInputElement>();
		render(<AdsFileUpload label="Arquivo de dados" ref={ref} />);
		expect(ref.current).toBe(input());
		expect(input()).toHaveAttribute('type', 'file');
		expect(renderToString(<AdsFileUpload label="Arquivo de dados" />)).toContain('type="file"');
	});

	it('has accessible states and no automatic axe violations', async () => {
		const { container } = render(
			<AdsFileUpload error="Arquivo inválido" label="Arquivo de dados" />,
		);
		expect(screen.getByRole('alert')).toHaveTextContent('Arquivo inválido');
		expect(input()).toHaveAttribute('aria-invalid', 'true');
		expect((await axe.run(container)).violations).toEqual([]);
	});
});
