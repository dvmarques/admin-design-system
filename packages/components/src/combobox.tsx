'use client';

import {
	forwardRef,
	useCallback,
	useEffect,
	useRef,
	useState,
	type ReactElement,
	type RefAttributes,
} from 'react';
import { useNativeFormReset } from './use-native-form-reset.js';
import { classNames } from './class-names.js';
import { formControlClasses } from './form-control-classes.js';
import { AdsIcon } from './icon.js';
import {
	OptionVisual,
	SelectedDescription,
	assignRef,
	defaultOptionMatch,
	enabledIndicesOf,
	selectedDescriptionIds,
	stepEnabledIndex,
	useComboboxSelection,
} from './combobox-shared.js';
import { ComboboxPopover } from './combobox-popover.js';
import type {
	AdsComboboxInputReason,
	AdsComboboxOption,
	AdsComboboxPopoverProps,
	AdsComboboxProps,
	AdsComboboxQueryReason,
	AdsComboboxTriggerContext,
} from './combobox-types.js';
import {
	OverlayPortal,
	useAnchoredPosition,
	useClickOutside,
	useEscapeKey,
	useStableId,
} from './overlay-utils.js';

export type {
	AdsComboboxInputReason,
	AdsComboboxOption,
	AdsComboboxPopoverProps,
	AdsComboboxProps,
	AdsComboboxQueryReason,
	AdsComboboxTriggerContext,
};

/** Single-select ARIA combobox. The selected value and the input text are separate states. */
const ComboboxInput = forwardRef<HTMLInputElement, AdsComboboxProps>(function ComboboxInput(
	{
		['aria-describedby']: describedBy,
		['aria-invalid']: ariaInvalid,
		className,
		clearLabel = 'Limpar seleção',
		clearable = true,
		defaultInputValue,
		defaultOpen = false,
		defaultValue = null,
		disabled,
		emptyText = 'Nenhuma opção encontrada',
		error,
		filterOptions = true,
		id,
		inputValue,
		loading = false,
		loadingText = 'Buscando opções...',
		name,
		onBlur,
		onFocus,
		onInputValueChange,
		onOpenChange,
		onRetry,
		onValueChange,
		open: controlledOpen,
		options,
		placeholder = 'Selecione uma opção',
		readOnly,
		renderOption,
		required,
		selectedOption,
		showOptionVisuals = true,
		showSelectedDescription = false,
		size = 'md',
		validationState = 'default',
		value,
		...inputProps
	},
	forwardedRef,
) {
	const { selected, selectedValue, setCachedOption, setUncontrolledValue } = useComboboxSelection({
		defaultValue,
		options,
		selectedOption,
		value,
	});
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const open = !disabled && !readOnly && (controlledOpen ?? uncontrolledOpen);
	const [draftInput, setDraftInput] = useState(defaultInputValue ?? '');
	const [editing, setEditing] = useState(defaultInputValue !== undefined && selectedValue === null);
	const [activeIndex, setActiveIndex] = useState(-1);
	const rootRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const retryRef = useRef<HTMLButtonElement>(null);
	const keyboardNavigationRef = useRef(false);
	const ignoreNextFocusRef = useRef(false);
	const listRef = useRef<HTMLElement>(null);
	const stableInputId = useStableId('ads-combobox-input');
	const listId = useStableId('ads-combobox-list');
	const inputId = id ?? stableInputId;
	const descriptionId = useStableId('ads-combobox-selected-description');
	const controlRef = useRef<HTMLDivElement>(null);
	// Reset externo: restaurar o rótulo da seleção por `inputValue` encerra a edição.
	const [previousInputValue, setPreviousInputValue] = useState(inputValue);
	if (inputValue !== previousInputValue) {
		setPreviousInputValue(inputValue);
		if (editing && selected && inputValue === selected.label) setEditing(false);
	}
	// Valores antigos não podem ser enviados enquanto o input exibe texto livre, inclusive quando
	// o texto controlado diverge externamente do rótulo da opção selecionada.
	const textDiverges =
		inputValue !== undefined && selected !== null && inputValue !== selected.label;
	const freeText = editing || textDiverges;
	const committedValue = freeText ? null : selectedValue;
	const description = showSelectedDescription && !freeText ? selected?.description : undefined;
	const selectedVisual =
		showOptionVisuals && !freeText && selected && (selected.avatar || selected.icon);
	const text =
		inputValue ??
		(editing
			? draftInput
			: selectedValue !== null
				? (selected?.label ?? defaultInputValue ?? '')
				: '');
	const query = (freeText || (inputValue !== undefined && selectedValue === null) ? text : '')
		.trim()
		.toLocaleLowerCase();
	const matches = filterOptions
		? options.filter((option) => defaultOptionMatch(option, query))
		: options;
	const enabledIndices = enabledIndicesOf(matches);
	const active = enabledIndices.includes(activeIndex) ? activeIndex : -1;
	const position = useAnchoredPosition(
		open,
		showSelectedDescription ? controlRef : rootRef,
		listRef,
		'bottom',
		'start',
	);

	const setOpen = useCallback(
		(next: boolean) => {
			if (controlledOpen === undefined) setUncontrolledOpen(next);
			onOpenChange?.(next);
		},
		[controlledOpen, onOpenChange],
	);

	const setText = (next: string, reason: AdsComboboxInputReason) => {
		if (inputValue === undefined) {
			setDraftInput(next);
		}
		setEditing(reason === 'input');
		onInputValueChange?.(next, reason);
	};

	const choose = (option: AdsComboboxOption) => {
		if (option.disabled) return;
		if (value === undefined) setUncontrolledValue(option.value);
		setCachedOption(option);
		setActiveIndex(-1);
		setText(option.label, 'select');
		onValueChange?.(option.value, option);
		setOpen(false);
		inputRef.current?.focus({ preventScroll: true });
	};

	const clear = () => {
		if (value === undefined) setUncontrolledValue(null);
		setCachedOption(null);
		setText('', 'clear');
		onValueChange?.(null, null);
		setActiveIndex(-1);
		setOpen(false);
		if (document.activeElement !== inputRef.current) ignoreNextFocusRef.current = true;
		inputRef.current?.focus({ preventScroll: true });
	};

	const dismiss = useCallback(() => setOpen(false), [setOpen]);
	useEscapeKey(open, () => {
		dismiss();
		inputRef.current?.focus({ preventScroll: true });
	});
	useClickOutside(open, listRef, (event) => {
		if (event.target instanceof Node && !rootRef.current?.contains(event.target)) dismiss();
	});
	// An externally controlled selected value supersedes any previous free-text edit.
	useEffect(() => {
		if (value !== undefined && value !== null) setEditing(false);
	}, [value]);

	useEffect(() => {
		if (open && active >= 0 && keyboardNavigationRef.current)
			document.getElementById(listId + '-option-' + active)?.scrollIntoView?.({ block: 'nearest' });
	}, [active, listId, open]);

	useEffect(() => {
		inputRef.current?.setCustomValidity(
			required && committedValue === null ? 'Selecione uma opção' : '',
		);
	}, [committedValue, required]);

	function resetSelection(input: HTMLInputElement) {
		const next = value === undefined ? defaultValue : value;
		const supplied = selectedOption?.value === next ? selectedOption : null;
		const cached = selected?.value === next ? selected : null;
		const match = options.find((item) => item.value === next);
		const option = match ?? supplied ?? cached;
		if (value === undefined) setUncontrolledValue(next);
		setCachedOption(option);
		setDraftInput(defaultInputValue ?? '');
		setEditing(next === null && defaultInputValue !== undefined);
		setActiveIndex(-1);
		keyboardNavigationRef.current = false;
		if (controlledOpen === undefined) setUncontrolledOpen(false);
		input.value = inputValue ?? (option?.label ?? defaultInputValue ?? '');
	}

	useNativeFormReset(inputRef, resetSelection, inputProps.form);

	const move = (direction: 'next' | 'previous') => {
		if (!open) setOpen(true);
		if (loading || error || enabledIndices.length === 0) return;
		keyboardNavigationRef.current = true;
		setActiveIndex(stepEnabledIndex(enabledIndices, active, direction));
	};
	return (
		<div className="ads-combobox relative w-full min-w-0" ref={rootRef}>
			<span role="status" aria-live="polite" className="sr-only">
				{open ? (loading ? loadingText : error || (matches.length === 0 ? emptyText : null)) : null}
			</span>
			<div className="relative" ref={controlRef}>
				<input
					{...inputProps}
					aria-activedescendant={
						open && !loading && !error && active >= 0 ? listId + '-option-' + active : undefined
					}
					aria-autocomplete="list"
					aria-busy={loading || undefined}
					aria-controls={open ? listId : undefined}
					aria-describedby={selectedDescriptionIds(
						describedBy,
						description ? descriptionId : undefined,
					)}
					aria-expanded={open}
					aria-invalid={validationState === 'error' ? true : ariaInvalid}
					aria-required={required || undefined}
					autoComplete="off"
					className={classNames(
						formControlClasses(size, validationState, className),
						clearable ? 'pe-[4.5rem]' : 'pe-9',
						selectedVisual ? 'ads-combobox__input--visual' : undefined,
					)}
					disabled={disabled}
					id={inputId}
					onBlur={(event) => {
						onBlur?.(event);
						const next = event.relatedTarget;
						if (
							!event.defaultPrevented &&
							(!next ||
								(next instanceof Node &&
									!rootRef.current?.contains(next) &&
									!listRef.current?.contains(next)))
						)
							setOpen(false);
					}}
					onChange={(event) => {
						// Um valor anterior não pode ser enviado enquanto um novo texto está sendo pesquisado.
						if (selectedValue !== null && !editing) {
							if (value === undefined) setUncontrolledValue(null);
							setCachedOption(null);
							onValueChange?.(null, null);
						}
						setText(event.target.value, 'input');
						setActiveIndex(-1);
						if (!open) setOpen(true);
					}}
					onFocus={(event) => {
						onFocus?.(event);
						if (ignoreNextFocusRef.current) {
							ignoreNextFocusRef.current = false;
						} else if (!event.defaultPrevented && !readOnly && !open) {
							setOpen(true);
						}
					}}
					onKeyDown={(event) => {
						inputProps.onKeyDown?.(event);
						if (event.defaultPrevented || event.nativeEvent.isComposing) return;
						if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
							event.preventDefault();
							move(event.key === 'ArrowDown' ? 'next' : 'previous');
						} else if (event.key === 'Enter' && open && !loading && !error && active >= 0) {
							event.preventDefault();
							const option = matches[active];
							if (option) choose(option);
						} else if (event.key === 'Escape' && open) {
							event.preventDefault();
							dismiss();
						} else if (event.key === 'Tab') {
							if (!event.shiftKey && open && error && onRetry) {
								event.preventDefault();
								retryRef.current?.focus({ preventScroll: true });
							} else if (open) {
								dismiss();
							}
						}
					}}
					placeholder={placeholder}
					readOnly={readOnly}
					required={required}
					ref={(node) => {
						inputRef.current = node;
						assignRef(forwardedRef, node);
					}}
					role="combobox"
					type="text"
					value={text}
				/>
				{selectedVisual ? (
					<span className="ads-combobox__selected-visual" aria-hidden="true">
						<OptionVisual option={selected!} />
					</span>
				) : null}
				{clearable && (selectedValue !== null || text.length > 0) && !disabled && !readOnly ? (
					<button
						aria-label={clearLabel}
						className="ads-combobox__clear absolute inset-y-0 end-9 flex w-8 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-focus-ring"
						onClick={clear}
						onMouseDown={(event) => event.preventDefault()}
						type="button"
					>
						<AdsIcon name="close" size="sm" />
					</button>
				) : null}
				<button
					aria-label="Mostrar opções"
					aria-expanded={open}
					className="ads-combobox__toggle absolute inset-y-0 end-1 flex w-8 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-50"
					disabled={disabled || readOnly}
					onClick={() => {
						const next = !open;
						setOpen(next);
						if (next && document.activeElement !== inputRef.current) {
							ignoreNextFocusRef.current = true;
							inputRef.current?.focus({ preventScroll: true });
						}
					}}
					onMouseDown={(event) => event.preventDefault()}
					type="button"
				>
					<AdsIcon name="chevronDown" size="sm" className={open ? 'rotate-180' : undefined} />
				</button>
			</div>
			{description ? <SelectedDescription id={descriptionId} description={description} /> : null}
			{name ? (
				<input
					disabled={disabled}
					form={inputProps.form}
					name={name}
					type="hidden"
					value={committedValue ?? ''}
				/>
			) : null}
			{open ? (
				<OverlayPortal>
					<section
						aria-label="Sugestões de pesquisa"
						className="ads-combobox__list fixed z-[var(--ads-layer-overlay)] m-0 max-h-64 overflow-y-auto overscroll-contain rounded-md border border-border bg-surface-raised p-1 font-sans text-sm text-text shadow-md"
						ref={position.attachContent}
						style={{
							...position.style,
							width: Math.max(200, rootRef.current?.getBoundingClientRect().width ?? 200),
							maxWidth: 'calc(100vw - 16px)',
						}}
					>
						<div
							aria-hidden="true"
							className={
								loading || error || matches.length === 0 ? 'px-3 py-2 text-text-muted' : 'sr-only'
							}
						>
							{loading ? loadingText : error || (matches.length === 0 ? emptyText : null)}
						</div>
						<ul
							aria-label="Sugestões"
							id={listId}
							role="listbox"
							hidden={Boolean(loading || error || matches.length === 0)}
							className="m-0 list-none p-0"
						>
							{!loading &&
								!error &&
								matches.map((option, index) => (
									<li
										aria-disabled={option.disabled || undefined}
										aria-selected={committedValue === option.value}
										className={classNames(
											'ads-combobox__option flex items-center gap-2 cursor-pointer rounded px-3 py-2',
											option.disabled
												? 'cursor-not-allowed opacity-50'
												: index === active
													? 'bg-surface-selected text-on-surface-selected'
													: 'hover:bg-surface-hover',
										)}
										id={listId + '-option-' + index}
										key={option.value}
										onClick={() => choose(option)}
										onMouseDown={(event) => event.preventDefault()}
										onMouseEnter={() => {
											keyboardNavigationRef.current = false;
											if (!option.disabled) setActiveIndex(index);
										}}
										role="option"
									>
										{showOptionVisuals && (option.avatar || option.icon) ? (
											<span className="ads-combobox__visual" aria-hidden="true">
												<OptionVisual option={option} />
											</span>
										) : null}
										{renderOption ? (
											renderOption(option)
										) : (
											<span className="flex flex-col gap-0.5">
												<span>{option.label}</span>
												{option.description ? (
													<span className="text-xs opacity-80">{option.description}</span>
												) : null}
											</span>
										)}
									</li>
								))}
						</ul>
						{error && onRetry ? (
							<button
								className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring"
								onKeyDown={(event) => {
									if (event.key !== 'Tab') return;
									if (event.shiftKey) {
										event.preventDefault();
										event.stopPropagation();
										inputRef.current?.focus({ preventScroll: true });
										return;
									}
									const root = rootRef.current;
									const dialog = root?.closest('[role="dialog"], [role="alertdialog"]');
									const candidates = Array.from(
										(dialog ?? document).querySelectorAll<HTMLElement>(
											'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
										),
									).filter(
										(element) =>
											root &&
											!root.contains(element) &&
											!listRef.current?.contains(element) &&
											element.getClientRects().length > 0,
									);
									const next =
										candidates.find(
											(element) =>
												root &&
												Boolean(
													root.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
												),
										) ?? (dialog ? (candidates[0] ?? inputRef.current) : null);
									if (next) {
										event.preventDefault();
										event.stopPropagation();
										setOpen(false);
										next.focus();
									}
								}}
								ref={retryRef}
								onMouseDown={(event) => event.preventDefault()}
								type="button"
								onBlur={(event) => {
									if (
										!rootRef.current?.contains(event.relatedTarget) &&
										!listRef.current?.contains(event.relatedTarget)
									)
										setOpen(false);
								}}
								onClick={() => {
									onRetry();
									inputRef.current?.focus({ preventScroll: true });
								}}
							>
								Tentar novamente
							</button>
						) : null}
					</section>
				</OverlayPortal>
			) : null}
		</div>
	);
});

export interface AdsComboboxComponent {
	/** Apresentação botão → popover com pesquisa separada. */
	(props: AdsComboboxPopoverProps): ReactElement | null;
	/** Campo editável com lista de sugestões (padrão); o `ref` aponta ao `input`. */
	(props: AdsComboboxProps & RefAttributes<HTMLInputElement>): ReactElement | null;
	displayName?: string;
}

/**
 * Single-select combobox. `presentation="input"` (padrão) é o campo editável com sugestões;
 * `presentation="popover"` é um botão que abre um painel com pesquisa separada e lista.
 */
export const AdsCombobox = forwardRef<HTMLInputElement, AdsComboboxProps | AdsComboboxPopoverProps>(
	function AdsCombobox(props, ref) {
		if (props.presentation === 'popover') return <ComboboxPopover {...props} />;
		// `presentation` seleciona o modo e não é um atributo do `input`.
		const inputProps: AdsComboboxProps = { ...props };
		delete inputProps.presentation;
		return <ComboboxInput {...inputProps} ref={ref} />;
	},
) as unknown as AdsComboboxComponent;
AdsCombobox.displayName = 'AdsCombobox';
