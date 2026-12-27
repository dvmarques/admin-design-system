import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef, type ReactElement, type Ref } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
	AdsAutocomplete,
	AdsButton,
	AdsCombobox,
	AdsFileUpload,
	AdsInput,
	AdsLink,
	AdsMultiSelect,
	AdsOTPInput,
	AdsPasswordInput,
} from '../src/index.js';
import { AdsMaskedInput } from '../src/masked-input.js';

const options = [
	{ value: 'SP', label: 'São Paulo' },
	{ value: 'RJ', label: 'Rio de Janeiro' },
];

/**
 * Compile-time contract: every migrated component accepts an omitted ref, an
 * explicit `undefined`, an object ref and a callback ref under
 * `exactOptionalPropertyTypes`. This file is typechecked by the package
 * `typecheck` script via `tsconfig.type-tests.json` (the main tsconfig only
 * includes `src/**`), so a regression in the ref props fails CI.
 */
const typeContract: ReactElement[] = [
	<AdsButton key="b1" ref={undefined}>
		Ok
	</AdsButton>,
	<AdsButton key="b2" ref={createRef<HTMLButtonElement>()}>
		Ok
	</AdsButton>,
	<AdsButton key="b3" ref={() => undefined}>
		Ok
	</AdsButton>,
	<AdsInput key="i1" aria-label="Nome" ref={undefined} />,
	<AdsInput key="i2" aria-label="Nome" ref={createRef<HTMLInputElement>()} />,
	<AdsLink key="l1" href="/" ref={undefined}>
		Início
	</AdsLink>,
	<AdsLink key="l2" href="/" ref={createRef<HTMLAnchorElement>()}>
		Início
	</AdsLink>,
	<AdsFileUpload key="f1" ref={undefined} />,
	<AdsFileUpload key="f2" ref={createRef<HTMLInputElement>()} />,
	<AdsOTPInput key="o1" aria-label="Código" ref={undefined} />,
	<AdsOTPInput key="o2" aria-label="Código" ref={createRef<HTMLInputElement>()} />,
	<AdsPasswordInput key="p1" aria-label="Senha" ref={undefined} />,
	<AdsPasswordInput key="p2" aria-label="Senha" ref={createRef<HTMLInputElement>()} />,
	<AdsPasswordInput key="p3" aria-label="Senha" ref={() => undefined} />,
	<AdsMultiSelect key="m1" aria-label="Estados" options={options} ref={undefined} />,
	<AdsMultiSelect
		key="m2"
		aria-label="Estados"
		options={options}
		ref={createRef<HTMLInputElement>()}
	/>,
	<AdsCombobox key="c1" aria-label="Estado" options={options} ref={undefined} />,
	<AdsCombobox
		key="c2"
		aria-label="Estado"
		options={options}
		ref={createRef<HTMLInputElement>()}
	/>,
	<AdsAutocomplete key="a1" aria-label="Estado" options={options} ref={undefined} />,
	<AdsAutocomplete
		key="a2"
		aria-label="Estado"
		options={options}
		ref={createRef<HTMLInputElement>()}
	/>,
	<AdsAutocomplete key="a3" aria-label="Estado" options={options} ref={() => undefined} />,
	<AdsMaskedInput key="k1" aria-label="Documento" inputRef={undefined} ref={undefined} />,
	<AdsMaskedInput
		key="k2"
		aria-label="Documento"
		inputRef={createRef<HTMLInputElement>()}
		ref={createRef<HTMLInputElement>()}
	/>,
];

describe('contrato de ref', () => {
	it('expõe os elementos do contrato de tipos', () => {
		expect(typeContract).toHaveLength(23);
	});

	it('AdsAutocomplete entrega o input ao ref de objeto e limpa no unmount', () => {
		const ref = createRef<HTMLInputElement>();
		const { unmount } = render(<AdsAutocomplete aria-label="Estado" options={options} ref={ref} />);
		expect(ref.current).toBe(screen.getByRole('combobox'));
		unmount();
		expect(ref.current).toBeNull();
	});

	it('AdsAutocomplete chama o callback ref e o cleanup do consumidor', () => {
		const cleanup = vi.fn();
		const callback = vi.fn(() => cleanup);
		const { unmount } = render(
			<AdsAutocomplete aria-label="Estado" options={options} ref={callback} />,
		);
		expect(callback).toHaveBeenCalledWith(screen.getByRole('combobox'));
		unmount();
		expect(cleanup).toHaveBeenCalledTimes(1);
		expect(callback).not.toHaveBeenCalledWith(null);
	});

	it('AdsAutocomplete preserva o reset nativo do formulário com ref externo', async () => {
		const ref = createRef<HTMLInputElement>();
		const { container } = render(
			<form>
				<AdsAutocomplete
					aria-label="Estado"
					defaultValue="SP"
					name="uf"
					options={options}
					ref={ref}
				/>
			</form>,
		);
		const input = screen.getByRole('combobox');
		fireEvent.change(input, { target: { value: 'Rio' } });
		container.querySelector('form')!.reset();
		await waitFor(() => expect(input).toHaveValue('São Paulo'));
		expect(ref.current).toBe(input);
	});

	it('mantém displayName público de AdsCombobox e AdsMaskedInput', () => {
		expect(AdsCombobox.displayName).toBe('AdsCombobox');
		expect(AdsMaskedInput.displayName).toBe('AdsMaskedInput');
	});
});

const combinedCases: Array<{
	name: string;
	render: (ref: Ref<HTMLInputElement>) => ReactElement;
}> = [
	{
		name: 'AdsCombobox',
		render: (ref) => <AdsCombobox aria-label="Estado" options={options} ref={ref} />,
	},
	{
		name: 'AdsAutocomplete',
		render: (ref) => <AdsAutocomplete aria-label="Estado" options={options} ref={ref} />,
	},
	{
		name: 'AdsMultiSelect',
		render: (ref) => <AdsMultiSelect aria-label="Estados" options={options} ref={ref} />,
	},
	{ name: 'AdsFileUpload', render: (ref) => <AdsFileUpload ref={ref} /> },
	{
		name: 'AdsOTPInput',
		render: (ref) => <AdsOTPInput aria-label="Código" ref={ref} />,
	},
	{
		name: 'AdsPasswordInput',
		render: (ref) => <AdsPasswordInput aria-label="Senha" ref={ref} />,
	},
	{
		name: 'AdsMaskedInput',
		render: (ref) => <AdsMaskedInput aria-label="Documento" ref={ref} />,
	},
];

describe.each(combinedCases)('callback ref combinado de $name', ({ render: renderCase }) => {
	it('preserva o cleanup do consumidor no unmount', () => {
		const cleanup = vi.fn();
		const callback = vi.fn(() => cleanup);
		const { unmount } = render(renderCase(callback));
		expect(callback).toHaveBeenCalledWith(expect.any(HTMLInputElement));
		unmount();
		expect(cleanup).toHaveBeenCalledTimes(1);
		expect(callback).not.toHaveBeenCalledWith(null);
	});

	it('chama o callback com null quando ele não devolve cleanup', () => {
		const callback = vi.fn(() => undefined);
		const { unmount } = render(renderCase(callback));
		unmount();
		expect(callback).toHaveBeenLastCalledWith(null);
	});

	it('troca de ref limpa o anterior e entrega o nó ao novo', () => {
		const cleanup = vi.fn();
		const first = vi.fn(() => cleanup);
		const second = createRef<HTMLInputElement>();
		const { rerender, unmount } = render(renderCase(first));
		rerender(renderCase(second));
		expect(cleanup).toHaveBeenCalledTimes(1);
		expect(second.current).toBeInstanceOf(HTMLInputElement);
		unmount();
		expect(second.current).toBeNull();
	});
});
