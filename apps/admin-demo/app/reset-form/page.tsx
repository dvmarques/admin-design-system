'use client';

import { useState } from 'react';
import {
	AdsAutocomplete,
	AdsButton,
	AdsCheckbox,
	AdsCombobox,
	AdsDatePicker,
	AdsFileUpload,
	AdsInput,
	AdsMultiSelect,
	AdsOTPInput,
	AdsPasswordInput,
	AdsRadio,
	AdsSelect,
	AdsSwitch,
	AdsTextarea,
	AdsTimePicker,
} from '@dvmarques/admin-ds-components';
import { AdsMaskedInput } from '@dvmarques/admin-ds-components/masked-input';

const options = [
	{ value: 'a', label: 'Alfa' },
	{ value: 'b', label: 'Beta' },
];

function selectOptions() {
	return (
		<>
			<option value="a">Alfa</option>
			<option value="b">Beta</option>
		</>
	);
}

/** Exercita as APIs públicas em um formulário real, incluindo controles associados por form. */
function ResetMatrix({ controlled }: { controlled: boolean }) {
	const id = controlled ? 'controlled' : 'uncontrolled';
	const [changed, setChanged] = useState(false);
	const [cancel, setCancel] = useState(false);
	const [edits, setEdits] = useState(0);
	const [maskedChanges, setMaskedChanges] = useState(0);
	const [initialFiles] = useState(() => [new File(['a'], 'initial.txt', { type: 'text/plain' })]);
	const [otherFiles] = useState(() => [new File(['b'], 'other.txt', { type: 'text/plain' })]);
	const edit = () => setEdits((count) => count + 1);
	const valueProps = <T,>(initial: T, other: T) =>
		controlled ? { value: changed ? other : initial } : { defaultValue: initial };
	const checkedProps = (initial: boolean) =>
		controlled ? { checked: changed ? !initial : initial } : { defaultChecked: initial };
	const filesProps = controlled
		? { files: changed ? otherFiles : initialFiles }
		: { defaultFiles: initialFiles };

	return (
		<section aria-labelledby={id + '-heading'} className="ads-layout-stack" data-testid={id}>
			<h2 id={id + '-heading'}>{controlled ? 'Controlado' : 'Não controlado'}</h2>
			<form
				className="ads-layout-stack"
				id={id}
				onReset={(event) => {
					if (cancel) event.preventDefault();
				}}
				onSubmit={(event) => event.preventDefault()}
			>
				<AdsInput aria-label="Texto" name="text" onChange={edit} {...valueProps('a', 'b')} />
				<AdsTextarea aria-label="Descrição" name="area" onChange={edit} {...valueProps('a', 'b')} />
				<AdsCheckbox label="Checkbox" name="check" onChange={edit} {...checkedProps(true)} />
				<AdsSwitch label="Switch" name="switch" onChange={edit} {...checkedProps(true)} />
				<AdsRadio label="Rádio A" name="radio" value="a" onChange={edit} {...checkedProps(true)} />
				<AdsRadio label="Rádio B" name="radio" value="b" onChange={edit} {...checkedProps(false)} />
				<AdsSelect aria-label="Select" name="select" onChange={edit} {...valueProps('a', 'b')}>
					{selectOptions()}
				</AdsSelect>
				<AdsSelect
					aria-label="Select múltiplo"
					multiple
					name="multiple"
					onChange={edit}
					{...valueProps(['a'], ['b'])}
				>
					{selectOptions()}
				</AdsSelect>
				<AdsDatePicker
					aria-label="Data"
					name="date"
					onValueChange={edit}
					{...valueProps('2026-03-10', '2026-03-15')}
				/>
				<AdsDatePicker
					aria-label="Início"
					mode="range"
					startName="start"
					endName="end"
					onValueChange={edit}
					{...valueProps(
						{ start: '2026-03-10', end: '2026-03-12' },
						{ start: '2026-03-15', end: '2026-03-18' },
					)}
				/>
				<AdsTimePicker
					aria-label="Horas"
					name="time"
					onValueChange={edit}
					{...valueProps('09:30', '15:45')}
				/>
				<AdsTimePicker aria-label="Horas parciais" name="partial" onValueChange={edit} />
				<AdsFileUpload accept=".txt" label="Arquivos" onFilesChange={edit} {...filesProps} />
				<AdsButton type="reset">Restaurar</AdsButton>
			</form>
			<AdsCheckbox
				label="Cancelar reset"
				checked={cancel}
				onChange={(event) => setCancel(event.target.checked)}
			/>
			{controlled ? (
				<AdsButton type="button" onClick={() => setChanged(true)}>
					Alterar props
				</AdsButton>
			) : null}
			<AdsOTPInput
				aria-label="OTP"
				form={id}
				length={4}
				name="otp"
				onChange={edit}
				onComplete={edit}
				{...valueProps('0012', '9876')}
			/>
			<AdsPasswordInput
				aria-label="Senha"
				form={id}
				name="password"
				onChange={edit}
				rules={[{ id: 'length', label: 'Seis caracteres', test: (value) => value.length >= 6 }]}
				{...valueProps('abc', 'abcdef')}
			/>
			<AdsMaskedInput
				aria-label="Máscara"
				form={id}
				mask="000-000"
				name="mask"
				onValueChange={() => setMaskedChanges((count) => count + 1)}
				{...valueProps('123-456', '987-654')}
			/>
			<AdsSelect
				aria-label="Select placeholder"
				form={id}
				name="placeholder"
				placeholder="Escolha"
				onChange={edit}
				{...valueProps('a', 'b')}
			>
				{selectOptions()}
			</AdsSelect>
			<AdsCombobox
				aria-label="Combobox"
				form={id}
				name="combo"
				options={options}
				required
				onInputValueChange={edit}
				onValueChange={edit}
				{...valueProps('a', 'b')}
			/>
			<div data-testid="popover">
				<p>Seleção em popover</p>
				<AdsCombobox
					aria-label="Combobox em popover"
					form={id}
					name="popover"
					options={options}
					panelLabel={id + ' opções'}
					presentation="popover"
					onInputValueChange={edit}
					onValueChange={edit}
					{...valueProps('a', 'b')}
				/>
			</div>
			<AdsAutocomplete
				aria-label="Autocomplete"
				form={id}
				name="auto"
				options={options}
				onInputValueChange={edit}
				onValueChange={edit}
				{...valueProps('a', 'b')}
			/>
			<AdsMultiSelect
				aria-label="MultiSelect"
				form={id}
				name="multi"
				options={options}
				required
				onValueChange={edit}
				{...valueProps(['a'], ['b'])}
			/>
			<p data-testid="edits">Edições: {edits}</p>
			<p data-testid="masked-changes">Máscara: {maskedChanges}</p>
		</section>
	);
}

export default function ResetFormPage() {
	return (
		<main className="ads-layout-container ads-layout-page ads-layout-stack">
			<h1>Reset nativo de formulário</h1>
			<ResetMatrix controlled={false} />
			<ResetMatrix controlled />
		</main>
	);
}
