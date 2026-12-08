'use client';

import { useRef, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { assignRef } from './combobox-shared.js';
import { useNativeFormReset } from './use-native-form-reset.js';

/** Internal client leaf. Uncontrolled selects remain native server-compatible elements. */
export function NativeControlledSelect({
	ref: consumerRef,
	...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
	const ref = useRef<HTMLSelectElement>(null);
	function restoreSelection(select: HTMLSelectElement) {
		const { multiple, value } = props;
		if (value === undefined) return;
		if (multiple) {
			const values = new Set(Array.isArray(value) ? value.map(String) : [String(value)]);
			for (const option of Array.from(select.options)) option.selected = values.has(option.value);
		} else {
			const options = Array.from(select.options);
			const target =
				options.find((option) => option.value === String(value)) ??
				options.find((option) => !option.disabled);
			if (target) target.selected = true;
		}
	}
	useNativeFormReset(ref, restoreSelection, props.form);
	return (
		<select
			{...props}
			ref={(node) => {
				assignRef(ref, node);
				assignRef(consumerRef, node);
			}}
		/>
	);
}

/** Internal client leaf for controlled checkbox, radio and switch inputs. */
export function NativeCheckedInput({
	ref: consumerRef,
	...props
}: InputHTMLAttributes<HTMLInputElement>) {
	const ref = useRef<HTMLInputElement>(null);
	useNativeFormReset(
		ref,
		(input) => {
			if (props.checked !== undefined) input.checked = props.checked;
		},
		props.form,
	);
	return (
		<input
			{...props}
			ref={(node) => {
				assignRef(ref, node);
				assignRef(consumerRef, node);
			}}
		/>
	);
}
