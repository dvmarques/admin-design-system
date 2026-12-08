'use client';

import { useRef, type SelectHTMLAttributes } from 'react';
import { useNativeFormReset } from './use-native-form-reset.js';
import { classNames } from './class-names.js';
import { formControlClasses } from './form-control-classes.js';
import type { AdsFormControlBase, AdsFormSize } from './form-types.js';
import { AdsSelectPlaceholder, type AdsSelectValue } from './select-placeholder.js';

export type { AdsSelectValue } from './select-placeholder.js';

export interface AdsSelectProps
	extends
		Omit<
			SelectHTMLAttributes<HTMLSelectElement>,
			'size' | 'className' | 'value' | 'defaultValue' | 'placeholder'
		>,
		AdsFormControlBase {
	size?: AdsFormSize;
	/**
	 * Texto da ausência de escolha, exibido como primeira opção do `select` simples. Opt-in: sem ele
	 * o componente é o `select` nativo. Ignorado quando `multiple` é usado.
	 */
	placeholder?: string;
	/**
	 * Valor controlado. Com `placeholder`, `null` indica ausência de seleção e `""` seleciona a
	 * opção real de valor vazio; sem `placeholder`, `null` equivale a `""` (ou a `[]` com `multiple`).
	 */
	value?: AdsSelectValue;
	/** Valor inicial não controlado, com a mesma semântica de `value`. */
	defaultValue?: AdsSelectValue;
}

/** A native select with design-system sizing and validation states. */
export function AdsSelect({
	['aria-invalid']: ariaInvalid,
	className,
	defaultValue,
	placeholder,
	size = 'md',
	validationState = 'default',
	value,
	...props
}: AdsSelectProps) {
	const nativeProps = {
		...props,
		'aria-invalid': validationState === 'error' ? true : ariaInvalid,
		className: formControlClasses(size, validationState, classNames('ads-select', className)),
	};
	const ref = useRef<HTMLSelectElement>(null);
	function restoreSelection(select: HTMLSelectElement) {
		if (value === undefined) return;
		if (props.multiple) {
			const values = new Set(Array.isArray(value) ? value.map(String) : [String(value ?? '')]);
			if (value === null) values.clear();
			for (const option of Array.from(select.options)) option.selected = values.has(option.value);
		} else {
			const options = Array.from(select.options);
			const target =
				options.find((option) => option.value === String(value ?? '')) ??
				options.find((option) => !option.disabled);
			if (target) target.selected = true;
		}
	}
	useNativeFormReset(
		ref,
		restoreSelection,
		props.form,
		value !== undefined && (placeholder === undefined || Boolean(props.multiple)),
	);
	if (placeholder !== undefined && !props.multiple) {
		return (
			<AdsSelectPlaceholder
				{...nativeProps}
				defaultValue={defaultValue}
				placeholder={placeholder}
				value={value}
			/>
		);
	}
	const empty = props.multiple ? [] : '';
	return (
		<select
			{...nativeProps}
			ref={ref}
			defaultValue={defaultValue === null ? empty : defaultValue}
			value={value === null ? empty : value}
		/>
	);
}
