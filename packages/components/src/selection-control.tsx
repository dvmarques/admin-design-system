'use client';

import { useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { useNativeFormReset } from './use-native-form-reset.js';
import { classNames } from './class-names.js';
import type { AdsFormControlBase, AdsFormSize } from './form-types.js';

const selectionSizes = {
	sm: 'h-4 w-4',
	md: 'h-5 w-5',
	lg: 'h-6 w-6',
} as const;

const switchSizes = {
	sm: {
		track: 'h-5 w-9 peer-checked:[&>span]:translate-x-4',
		thumb: 'left-0.5 top-0.5 h-4 w-4',
	},
	md: {
		track: 'h-6 w-10 peer-checked:[&>span]:translate-x-4',
		thumb: 'left-1 top-1 h-4 w-4',
	},
	lg: {
		track: 'h-7 w-12 peer-checked:[&>span]:translate-x-5',
		thumb: 'left-1 top-1 h-5 w-5',
	},
} as const;

export interface AdsSelectionControlProps
	extends
		Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className' | 'size'>,
		AdsFormControlBase {
	label?: ReactNode;
	size?: AdsFormSize;
}

function SelectionControl({
	type,
	props,
}: {
	type: 'checkbox' | 'radio';
	props: AdsSelectionControlProps;
}) {
	const {
		['aria-invalid']: ariaInvalid,
		className,
		label,
		size = 'md',
		validationState = 'default',
		...inputProps
	} = props;
	const ref = useCheckedReset(inputProps);
	const indicatorClass =
		type === 'checkbox'
			? 'rounded-sm peer-checked:after:absolute peer-checked:after:left-1/2 peer-checked:after:top-1/2 peer-checked:after:h-2 peer-checked:after:w-1 peer-checked:after:-translate-x-1/2 peer-checked:after:-translate-y-[60%] peer-checked:after:rotate-45 peer-checked:after:border-b-2 peer-checked:after:border-r-2 peer-checked:after:border-surface'
			: 'rounded-full peer-checked:after:absolute peer-checked:after:left-1/2 peer-checked:after:top-1/2 peer-checked:after:h-2 peer-checked:after:w-2 peer-checked:after:-translate-x-1/2 peer-checked:after:-translate-y-1/2 peer-checked:after:rounded-full peer-checked:after:bg-surface';
	return (
		<label
			className={classNames(
				'ads-selection-control inline-flex items-center gap-2 text-sm leading-normal text-text',
				className,
			)}
		>
			<input
				{...inputProps}
				ref={ref}
				aria-invalid={validationState === 'error' ? true : ariaInvalid}
				className={classNames('ads-selection-control__input peer sr-only')}
				type={type}
			/>
			<span
				aria-hidden="true"
				className={classNames(
					'pointer-events-none relative shrink-0 border border-border-control bg-form-background transition-[background-color,border-color,transform] duration-[var(--ads-motion-normal)] ease-[var(--ads-motion-easing)] peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring-offset peer-disabled:opacity-60',
					selectionSizes[size],
					indicatorClass,
					validationState === 'error' &&
						'border-form-invalid peer-checked:border-form-invalid peer-checked:bg-form-invalid',
				)}
			/>
			{label ? <span>{label}</span> : null}
		</label>
	);
}

export function AdsCheckbox(props: AdsSelectionControlProps) {
	return <SelectionControl type="checkbox" props={props} />;
}

export function AdsRadio(props: AdsSelectionControlProps) {
	return <SelectionControl type="radio" props={props} />;
}

function useCheckedReset(props: AdsSelectionControlProps) {
	const ref = useRef<HTMLInputElement>(null);
	useNativeFormReset(
		ref,
		(input) => {
			if (props.checked !== undefined) input.checked = props.checked;
		},
		props.form,
		props.checked !== undefined,
	);
	return ref;
}

export function AdsSwitch(props: AdsSelectionControlProps) {
	const {
		['aria-invalid']: ariaInvalid,
		className,
		label,
		size = 'md',
		validationState = 'default',
		...inputProps
	} = props;
	const ref = useCheckedReset(inputProps);
	return (
		<label className={classNames('ads-switch inline-flex items-center gap-2 text-text', className)}>
			<span className="relative inline-flex">
				<input
					{...inputProps}
					ref={ref}
					aria-invalid={validationState === 'error' ? true : ariaInvalid}
					className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
					type="checkbox"
				/>
				<span
					aria-hidden="true"
					className={classNames(
						'pointer-events-none relative block rounded-full border border-border-control bg-surface transition-colors duration-[var(--ads-motion-fast)] peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring-offset peer-disabled:opacity-50',
						switchSizes[size].track,
						validationState === 'error' && 'border-form-invalid',
					)}
				>
					<span
						className={classNames(
							'absolute block rounded-full bg-surface-muted transition-[background-color,transform] duration-[var(--ads-motion-fast)] peer-checked:bg-surface',
							switchSizes[size].thumb,
						)}
					/>
				</span>
			</span>
			{label ? <span>{label}</span> : null}
		</label>
	);
}
