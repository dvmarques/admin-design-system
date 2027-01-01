'use client';

import {
	useMemo,
	useRef,
	useState,
	type ChangeEvent,
	type FocusEvent,
	type InputHTMLAttributes,
	type KeyboardEvent,
	type Ref,
} from 'react';
import { useAdsContextState } from './ads-provider.js';
import { classNames } from './class-names.js';
import { resolveLocale } from './date-utils.js';
import { formControlClasses } from './form-control-classes.js';
import type { AdsFormControlBase, AdsFormSize } from './form-types.js';
import { useCombinedRef } from './ref-utils.js';
import { useNativeFormReset } from './use-native-form-reset.js';

/** Formato de exibição do `AdsNumberInput`, mapeado para `Intl.NumberFormat`. */
export type AdsNumberFormat = 'currency' | 'percent' | 'decimal' | 'integer';

export interface AdsNumberInputProps
	extends
		Omit<
			InputHTMLAttributes<HTMLInputElement>,
			'size' | 'className' | 'value' | 'defaultValue' | 'type' | 'min' | 'max' | 'step'
		>,
		AdsFormControlBase {
	/** Aceita valores negativos. Padrão: `true`; `min` maior que zero também os exclui. */
	allowNegative?: boolean;
	/** Código ISO 4217 usado com `format="currency"`. Padrão: `BRL`. */
	currency?: string;
	/** Valor inicial de um campo não controlado; `null` é vazio. */
	defaultValue?: number | null;
	/**
	 * Formato de exibição. Padrão: `decimal`. Com `percent`, o valor é a fração do
	 * `Intl.NumberFormat` (`0.15` exibe `15%`); com `integer`, o commit arredonda.
	 */
	format?: AdsNumberFormat;
	/** Tag BCP 47. Padrão: locale do `AdsProvider`, ou `pt-BR`. */
	locale?: string;
	/** Maior valor aceito no commit (blur, Enter ou setas); a digitação não é limitada. */
	max?: number;
	/** Casas decimais máximas exibidas e mantidas no commit. Padrão do formato (moeda: 2). */
	maximumFractionDigits?: number;
	/** Menor valor aceito no commit (blur, Enter ou setas); a digitação não é limitada. */
	min?: number;
	/** Casas decimais mínimas exibidas. Padrão do formato (moeda: 2). */
	minimumFractionDigits?: number;
	/** Chamado a cada edição válida e no commit, com o valor numérico ou `null` (vazio). */
	onValueChange?: (value: number | null) => void;
	/** Ref para o input nativo (ref como prop, React 19). */
	ref?: Ref<HTMLInputElement> | undefined;
	size?: AdsFormSize;
	/**
	 * Incremento das setas ↑/↓ (Shift multiplica por 10). Padrão: `1`, ou `0.01`
	 * (um ponto percentual) com `format="percent"`.
	 */
	step?: number;
	/** Valor controlado; `null` é vazio. Sem a prop, o campo é não controlado. */
	value?: number | null;
}

interface FormatConfig {
	formatter: Intl.NumberFormat;
	editableFormatter: Intl.NumberFormat;
	decimalSeparator: string;
	groupSeparator: string;
	maximumFractionDigits: number;
}

function clampFractionDigits(value: number | undefined, fallback: number) {
	if (value === undefined || !Number.isFinite(value)) return fallback;
	return Math.min(20, Math.max(0, Math.trunc(value)));
}

function buildConfig(
	locale: string,
	format: AdsNumberFormat,
	currency: string,
	minimumFractionDigits: number | undefined,
	maximumFractionDigits: number | undefined,
): FormatConfig {
	const defaults = {
		currency: { minimum: 2, maximum: 2 },
		percent: { minimum: 0, maximum: 0 },
		decimal: { minimum: 0, maximum: 3 },
		integer: { minimum: 0, maximum: 0 },
	}[format];
	const maximum = clampFractionDigits(maximumFractionDigits, defaults.maximum);
	const minimum = Math.min(clampFractionDigits(minimumFractionDigits, defaults.minimum), maximum);
	const options: Intl.NumberFormatOptions = {
		style: format === 'integer' ? 'decimal' : format,
		minimumFractionDigits: minimum,
		maximumFractionDigits: maximum,
	};
	if (format === 'currency') {
		try {
			options.currency = currency;
			// Valida o código ISO; um código inválido cai para BRL em vez de quebrar a tela.
			new Intl.NumberFormat(locale, options);
		} catch {
			options.currency = 'BRL';
		}
	}
	const formatter = new Intl.NumberFormat(locale, options);
	const editableFormatter = new Intl.NumberFormat(locale, {
		style: 'decimal',
		useGrouping: false,
		minimumFractionDigits: minimum,
		maximumFractionDigits: maximum,
	});
	const parts = formatter.formatToParts(12345.6);
	return {
		formatter,
		editableFormatter,
		decimalSeparator: parts.find((part) => part.type === 'decimal')?.value ?? '.',
		groupSeparator: parts.find((part) => part.type === 'group')?.value ?? ',',
		maximumFractionDigits: maximum,
	};
}

/**
 * Interpreta o texto digitado/colado de forma tolerante: remove símbolo de moeda, `%`,
 * espaços e separadores de milhar, e aceita vírgula ou ponto como separador decimal
 * (o último dos dois, quando ambos aparecem; um separador de milhar do locale só é
 * decimal quando não forma agrupamento válido, ex. `1234.56` em pt-BR).
 * Retorna `undefined` para texto inválido e `null` para vazio ou só o sinal.
 */
function parseText(text: string, config: FormatConfig, format: AdsNumberFormat) {
	const trimmed = text.trim();
	if (trimmed === '') return null;
	const negative = /^[-−(]/.test(trimmed) || /[-−)]$/.test(trimmed);
	const cleaned = trimmed.replace(/[^\d.,]/g, '');
	if (cleaned === '') return trimmed === '-' || trimmed === '−' ? null : undefined;

	const lastComma = cleaned.lastIndexOf(',');
	const lastDot = cleaned.lastIndexOf('.');
	let normalized: string;
	if (lastComma >= 0 && lastDot >= 0) {
		const decimalIndex = Math.max(lastComma, lastDot);
		normalized =
			cleaned.slice(0, decimalIndex).replace(/[.,]/g, '') +
			'.' +
			cleaned.slice(decimalIndex + 1).replace(/[.,]/g, '');
	} else if (lastComma >= 0 || lastDot >= 0) {
		const separator = lastComma >= 0 ? ',' : '.';
		const occurrences = cleaned.split(separator).length - 1;
		const [integerPart = '', fractionPart = ''] = cleaned.split(separator);
		const isGrouping =
			separator === config.groupSeparator &&
			(occurrences > 1 || (fractionPart.length === 3 && integerPart.length <= 3));
		normalized = isGrouping ? cleaned.replaceAll(separator, '') : `${integerPart}.${fractionPart}`;
	} else {
		normalized = cleaned;
	}
	if (!/^\d*(\.\d*)?$/.test(normalized) || normalized === '.') return undefined;
	const parsed = Number(normalized);
	if (!Number.isFinite(parsed)) return undefined;
	const signed = negative ? -parsed : parsed;
	return format === 'percent' ? signed / 100 : signed;
}

function roundTo(value: number, fractionDigits: number) {
	const factor = 10 ** fractionDigits;
	// O deslocamento em string evita o erro binário clássico (1.005 * 100 = 100.4999…).
	return Math.round(Number(`${value}e${fractionDigits}`)) / factor;
}

/**
 * Entrada numérica/monetária formatada com `Intl.NumberFormat`: moeda (BRL por padrão),
 * percentual (valor como fração, `0.15` = `15%`), decimal ou inteiro. Durante a edição o
 * texto é livre e tolerante (vírgula/ponto, colagem com símbolo e milhar); no blur ou
 * Enter o valor é arredondado às casas do formato, limitado a `min`/`max` e reformatado.
 * Vazio é `null`. Setas ↑/↓ aplicam `step`. Sem steppers visuais: o campo compõe com
 * `AdsField`/`AdsInputGroup` como os demais inputs. `name` envia o valor bruto numérico
 * em campo oculto, como o `AdsDatePicker`.
 */
export function AdsNumberInput({
	allowNegative = true,
	autoComplete = 'off',
	currency = 'BRL',
	defaultValue,
	disabled,
	format = 'decimal',
	inputMode,
	locale: localeProp,
	max,
	maximumFractionDigits,
	min,
	minimumFractionDigits,
	name,
	onBlur,
	onChange,
	onFocus,
	onKeyDown,
	onValueChange,
	readOnly,
	ref: externalRef,
	required,
	size = 'md',
	step,
	validationState = 'default',
	value,
	['aria-invalid']: ariaInvalid,
	className,
	...props
}: AdsNumberInputProps) {
	const adsContext = useAdsContextState();
	const locale = useMemo(
		() => resolveLocale(localeProp ?? adsContext?.locale ?? 'pt-BR'),
		[localeProp, adsContext?.locale],
	);
	const config = useMemo(
		() => buildConfig(locale, format, currency, minimumFractionDigits, maximumFractionDigits),
		[locale, format, currency, minimumFractionDigits, maximumFractionDigits],
	);
	const isControlled = value !== undefined;
	const [innerValue, setInnerValue] = useState<number | null>(defaultValue ?? null);
	const current = isControlled ? value : innerValue;
	const [draft, setDraft] = useState<string | null>(null);
	const [invalid, setInvalid] = useState(false);
	const inputRef = useRef<HTMLInputElement | null>(null);
	const focusValueRef = useRef<number | null>(null);
	const combinedRef = useCombinedRef(inputRef, externalRef);

	const formatValue = (next: number | null) =>
		next === null || !Number.isFinite(next) ? '' : config.formatter.format(next);
	// Texto editável ao focar: sem símbolo/milhar, com o separador decimal do locale;
	// percentual edita em pontos (15), como é exibido.
	const editableText = (next: number | null) => {
		if (next === null || !Number.isFinite(next)) return '';
		const points = format === 'percent' ? next * 100 : next;
		return config.editableFormatter.format(points);
	};

	const lowerBound = Math.max(min ?? Number.NEGATIVE_INFINITY, allowNegative ? -Infinity : 0);
	const upperBound = max ?? Number.POSITIVE_INFINITY;
	const commitValue = (next: number | null) => {
		if (next === null) return null;
		const rounded = roundTo(next, config.maximumFractionDigits + (format === 'percent' ? 2 : 0));
		return Math.min(upperBound, Math.max(lowerBound, rounded));
	};
	const emit = (next: number | null) => {
		if (!isControlled) setInnerValue(next);
		if (next !== current) onValueChange?.(next);
	};

	useNativeFormReset(inputRef, (input) => {
		const next = isControlled ? current : (defaultValue ?? null);
		if (!isControlled) setInnerValue(next);
		setDraft(null);
		setInvalid(false);
		input.value = formatValue(next);
	});

	const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
		focusValueRef.current = current;
		if (!readOnly) setDraft(editableText(current));
		onFocus?.(event);
	};
	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const text = event.target.value;
		setDraft(text);
		const parsed = parseText(text, config, format);
		if (parsed === undefined) {
			setInvalid(true);
		} else {
			setInvalid(false);
			emit(parsed);
		}
		onChange?.(event);
	};
	const commitDraft = () => {
		if (draft === null) return;
		const parsed = parseText(draft, config, format);
		setDraft(null);
		if (parsed === undefined) {
			// Texto inválido não commita: volta ao valor de quando o campo ganhou foco.
			setInvalid(false);
			emit(focusValueRef.current);
			return;
		}
		setInvalid(false);
		emit(commitValue(parsed));
	};
	const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
		commitDraft();
		onBlur?.(event);
	};
	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Enter' && draft !== null) {
			event.preventDefault();
			commitDraft();
			// Mantém o foco e volta ao texto editável do valor já commitado.
			const parsed = parseText(draft, config, format);
			setDraft(editableText(parsed === undefined ? current : commitValue(parsed)));
		} else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && !disabled && !readOnly) {
			event.preventDefault();
			const base = parseText(draft ?? '', config, format) ?? current ?? 0;
			const increment = (step ?? (format === 'percent' ? 0.01 : 1)) * (event.shiftKey ? 10 : 1);
			const next = commitValue(base + (event.key === 'ArrowUp' ? increment : -increment));
			emit(next);
			setDraft(editableText(next));
			setInvalid(false);
		}
		onKeyDown?.(event);
	};

	const text = draft ?? formatValue(current);
	return (
		<>
			<input
				{...props}
				aria-invalid={validationState === 'error' || invalid ? true : ariaInvalid}
				aria-valuemax={Number.isFinite(upperBound) ? upperBound : undefined}
				aria-valuemin={Number.isFinite(lowerBound) ? lowerBound : undefined}
				aria-valuenow={current ?? undefined}
				aria-valuetext={current === null ? undefined : formatValue(current)}
				autoComplete={autoComplete}
				className={classNames(
					'ads-number-input',
					formControlClasses(size, invalid ? 'error' : validationState, className),
				)}
				disabled={disabled}
				inputMode={inputMode ?? (format === 'integer' ? 'numeric' : 'decimal')}
				onBlur={handleBlur}
				onChange={handleChange}
				onFocus={handleFocus}
				onKeyDown={handleKeyDown}
				readOnly={readOnly}
				ref={combinedRef}
				required={required}
				role="spinbutton"
				type="text"
				value={text}
			/>
			{name ? (
				<input
					disabled={disabled}
					name={name}
					type="hidden"
					value={current === null ? '' : String(current)}
				/>
			) : null}
		</>
	);
}
