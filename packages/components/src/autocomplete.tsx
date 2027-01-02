'use client';

import { useEffect, useRef, useState } from 'react';
import { useNativeFormReset } from './use-native-form-reset.js';
import { useCombinedRef } from './ref-utils.js';
import { AdsCombobox, type AdsComboboxOption, type AdsComboboxProps } from './combobox.js';

export interface AdsAutocompleteProps extends Omit<
	AdsComboboxProps,
	'options' | 'filterOptions' | 'loading' | 'error' | 'onRetry'
> {
	options?: readonly AdsComboboxOption[];
	loadOptions?: (query: string, signal: AbortSignal) => Promise<readonly AdsComboboxOption[]>;
	debounceMs?: number;
	minQueryLength?: number;
	onLoadError?: (error: unknown) => void;
	/** Identifica a origem dos dados; ao mudar, a consulta pendente é abortada e a busca é refeita. */
	requestKey?: string | number;
}

/** Searchable single selection with either a local list or an optional async provider. */
export function AdsAutocomplete({
	options = [],
	loadOptions,
	debounceMs = 250,
	minQueryLength = 1,
	onInputValueChange,
	onValueChange,
	onLoadError,
	requestKey,
	inputValue,
	defaultInputValue,
	disabled,
	ref: forwardedRef,
	...props
}: AdsAutocompleteProps) {
	const [typedQuery, setTypedQuery] = useState(defaultInputValue ?? '');
	const [suppressedQuery, setSuppressedQuery] = useState<string | null>(() => {
		const selectedValue = props.value !== undefined ? props.value : props.defaultValue;
		const selected =
			props.selectedOption ?? options.find((option) => option.value === selectedValue);
		const text = inputValue ?? defaultInputValue;
		return selectedValue != null &&
			text !== undefined &&
			(inputValue === undefined || !selected || selected.label === text)
			? text
			: null;
	});
	const [retryKey, setRetryKey] = useState(0);
	const [remoteResult, setRemoteResult] = useState<{
		search: number;
		options: readonly AdsComboboxOption[];
	} | null>(null);
	const [settledSearch, setSettledSearch] = useState<number | null>(null);
	const [requestError, setRequestError] = useState<{
		search: number;
		message: string;
	} | null>(null);
	const generation = useRef(0);
	const resetRef = useRef<HTMLInputElement>(null);
	const combinedRef = useCombinedRef(resetRef, forwardedRef);
	const loadOptionsRef = useRef(loadOptions);
	const onLoadErrorRef = useRef(onLoadError);
	useEffect(() => {
		loadOptionsRef.current = loadOptions;
		onLoadErrorRef.current = onLoadError;
	}, [loadOptions, onLoadError]);
	const remote = Boolean(loadOptions);
	const query = inputValue !== undefined ? inputValue : typedQuery;
	const suppressRemote =
		suppressedQuery !== null && (inputValue === undefined || query === suppressedQuery);
	const ready = !disabled && !suppressRemote && query.trim().length >= minQueryLength;

	// Geração por busca efetiva: espelha as dependências que reiniciam o efeito de
	// busca, para não reexibir resultado/erro antigos enquanto a nova busca não conclui.
	const signature = JSON.stringify([
		debounceMs,
		disabled,
		minQueryLength,
		query,
		requestKey,
		retryKey,
		remote,
		suppressRemote,
	]);
	const [search, setSearch] = useState({ generation: 0, signature });
	if (search.signature !== signature) {
		setSearch({ generation: search.generation + 1, signature });
	}
	const searchGeneration = search.generation;

	useEffect(() => {
		const requestId = ++generation.current;
		const controller = new AbortController();
		if (!remote || disabled || suppressRemote || query.trim().length < minQueryLength) {
			return () => controller.abort();
		}
		// New query invalidates the previous result immediately.
		const timeout = setTimeout(
			() => {
				void Promise.resolve()
					.then(() => loadOptionsRef.current?.(query, controller.signal) ?? [])
					.then((results) => {
						if (controller.signal.aborted || requestId !== generation.current) return;
						setRemoteResult({ search: searchGeneration, options: results });
						setRequestError(null);
						setSettledSearch(searchGeneration);
					})
					.catch((reason: unknown) => {
						if (controller.signal.aborted || requestId !== generation.current) return;
						setRequestError({
							search: searchGeneration,
							message: (reason instanceof Error && reason.message) || 'Falha ao buscar opções',
						});
						setRemoteResult(null);
						setSettledSearch(searchGeneration);
						onLoadErrorRef.current?.(reason);
					});
			},
			Math.max(0, debounceMs),
		);
		return () => {
			clearTimeout(timeout);
			controller.abort();
		};
	}, [
		debounceMs,
		disabled,
		minQueryLength,
		query,
		requestKey,
		retryKey,
		remote,
		searchGeneration,
		suppressRemote,
	]);
	useNativeFormReset(
		resetRef,
		() => {
			generation.current += 1;
			const selected = props.value !== undefined ? props.value : props.defaultValue;
			const text = inputValue ?? defaultInputValue ?? '';
			const option = props.selectedOption ?? options.find((item) => item.value === selected);
			setTypedQuery(defaultInputValue ?? '');
			setSuppressedQuery(
				selected != null && (inputValue === undefined || !option || option.label === text)
					? text
					: null,
			);
			setRemoteResult(null);
			setRequestError(null);
			setRetryKey((previous) => previous + 1);
		},
		props.form,
	);
	const loading = settledSearch !== searchGeneration;
	const visibleOptions = remoteResult?.search === searchGeneration ? remoteResult.options : [];
	const visibleError = requestError?.search === searchGeneration ? requestError.message : null;
	// Invalidate responses on the input event, before an obsolete provider settles.
	const onTyping: AdsComboboxProps['onInputValueChange'] = (text, reason) => {
		generation.current += 1;
		if (reason === 'input') {
			setSuppressedQuery(null);
			setTypedQuery(text);
			setRequestError(null);
			setRemoteResult(null);
		} else if (reason === 'clear' || reason === 'select') {
			setSuppressedQuery(reason === 'select' ? text : null);
			setTypedQuery('');
			setRequestError(null);
			setRemoteResult(null);
		}
		onInputValueChange?.(text, reason);
	};

	return (
		<AdsCombobox
			{...props}
			ref={combinedRef}
			{...(defaultInputValue !== undefined ? { defaultInputValue } : {})}
			{...(disabled !== undefined ? { disabled } : {})}
			emptyText={
				remote && !ready ? 'Digite para buscar' : (props.emptyText ?? 'Nenhuma opção encontrada')
			}
			error={remote && ready ? visibleError : null}
			filterOptions={!remote}
			{...(inputValue !== undefined ? { inputValue } : {})}
			loading={remote && ready && loading}
			onInputValueChange={onTyping}
			onRetry={() => {
				setRequestError(null);
				setRetryKey((previous) => previous + 1);
			}}
			onValueChange={(value, option) => {
				onValueChange?.(value, option);
			}}
			options={remote ? (ready ? visibleOptions : []) : options}
		/>
	);
}
