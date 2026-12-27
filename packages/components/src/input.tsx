import type { InputHTMLAttributes, Ref } from 'react';
import { formControlClasses } from './form-control-classes.js';
import type { AdsFormControlBase, AdsFormSize } from './form-types.js';

export interface AdsInputProps
	extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'className'>, AdsFormControlBase {
	/** Ref to the native input (React 19 ref as a prop). */
	ref?: Ref<HTMLInputElement> | undefined;
	size?: AdsFormSize;
}

/** A native text input with design-system sizing and validation states. */
export function AdsInput({
	['aria-invalid']: ariaInvalid,
	className,
	ref,
	size = 'md',
	validationState = 'default',
	...props
}: AdsInputProps) {
	return (
		<input
			ref={ref}
			{...props}
			aria-invalid={validationState === 'error' ? true : ariaInvalid}
			className={formControlClasses(size, validationState, className)}
		/>
	);
}
