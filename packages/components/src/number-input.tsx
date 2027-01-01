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
	currencySymbol: string;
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
	// Separadores vêm de um formatter decimal auxiliar com pelo menos uma casa:
	// formatos com zero casas (integer, percent, maximumFractionDigits=0) não têm
	// parte decimal, e um fallback '.' conflitaria com o agrupamento pt-BR
	// (`1.234` inteiro viraria 1,234). O símbolo da moeda segue do formatter real.
	const separatorParts = new Intl.NumberFormat(locale, {
		style: 'decimal',
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	}).formatToParts(12345.6);
	return {
		formatter,
		editableFormatter,
		currencySymbol: parts.find((part) => part.type === 'currency')?.value ?? '',
		decimalSeparator: separatorParts.find((part) => part.type === 'decimal')?.value ?? '.',
		groupSeparator: separatorParts.find((part) => part.type === 'group')?.value ?? ',',
		maximumFractionDigits: maximum,
	};
}

/**
 * Interpreta o texto digitado/colado com gramática estrita: só dígitos, os separadores
 * `.`/`,` (ou o separador de agrupamento do locale, quando é espaço), um sinal
 * (`-`/`−`/`+` no início, `-`/`−` no fim ou parênteses contábeis), o símbolo/código da
 * moeda configurada (com `format="currency"`) e `%` no fim (com `format="percent"`).
 * Qualquer outro caractere invalida o texto inteiro — nada é removido silenciosamente
 * (`abc123` não vira `123`).
 *
 * Precedência dos separadores: o separador decimal do locale é sempre decimal e só pode
 * aparecer uma vez (`1,2,3` em pt-BR é inválido). O separador de agrupamento do locale
 * forma milhar quando o agrupamento é válido (primeiro grupo de 1–3 dígitos, demais com
 * 3): em pt-BR, `1.234` é `1234` e `1.234.567` é `1234567`. Fora de um agrupamento
 * válido, um único separador de agrupamento é aceito como decimal alternativo
 * (`1234.56` e `1.5` em pt-BR, `1234,56` em en-US). Com os dois separadores, o decimal
 * é o último e o outro precisa formar agrupamento válido (`1.234,56`, `1,234.56`).
 * Retorna `undefined` para texto inválido e `null` para vazio ou só o sinal.
 */
function isValidGrouping(integerPart: string, separator: string) {
	const groups = integerPart.split(separator);
	return (
		groups.length > 1 &&
		groups[0] !== undefined &&
		groups[0].length >= 1 &&
		groups[0].length <= 3 &&
		groups.slice(1).every((group) => group.length === 3)
	);
}

function parseText(text: string, config: FormatConfig, format: AdsNumberFormat, currency: string) {
	let rest = text.trim();
	if (rest === '') return null;

	// Sinal: parênteses contábeis, prefixo ou sufixo — nunca mais de um.
	let negative = false;
	if (rest.startsWith('(') || rest.endsWith(')')) {
		if (!rest.startsWith('(') || !rest.endsWith(')')) return undefined;
		negative = true;
		rest = rest.slice(1, -1).trim();
	}
	if (/^[-−+]/.test(rest)) {
		if (negative) return undefined;
		negative = rest[0] !== '+';
		rest = rest.slice(1).trim();
	} else if (/[-−]$/.test(rest)) {
		if (negative) return undefined;
		negative = true;
		rest = rest.slice(0, -1).trim();
	}
	if (rest === '') return null;

	// Símbolo/código da moeda configurada ou `%`, uma única vez e na borda.
	if (format === 'currency') {
		const symbol = config.currencySymbol;
		const code = currency.toUpperCase();
		if (symbol !== '' && rest.startsWith(symbol)) rest = rest.slice(symbol.length).trim();
		else if (symbol !== '' && rest.endsWith(symbol)) rest = rest.slice(0, -symbol.length).trim();
		else if (rest.toUpperCase().startsWith(code)) rest = rest.slice(code.length).trim();
		else if (rest.toUpperCase().endsWith(code)) rest = rest.slice(0, -code.length).trim();
	} else if (format === 'percent' && rest.endsWith('%')) {
		rest = rest.slice(0, -1).trim();
	}
	if (rest === '') return undefined;

	// Separador de agrupamento em espaço (ex. fr-FR) vira o separador canônico do locale
	// apenas entre dígitos; qualquer outro caractere fora de dígitos/./, invalida.
	const groupSeparator = config.groupSeparator;
	if (groupSeparator !== '.' && groupSeparator !== ',' && groupSeparator.trim() === '') {
		rest = rest.replace(/[\u00a0\u202f ](?=\d)/g, groupSeparator);
	}
	const allowed = new Set(['.', ',', groupSeparator]);
	if (![...rest].every((char) => /\d/.test(char) || allowed.has(char))) return undefined;
	if (!/\d/.test(rest)) return undefined;

	const decimalSeparator = config.decimalSeparator;
	const separators = ['.', ',', groupSeparator].filter(
		(separator, index, all) => separator !== '' && all.indexOf(separator) === index,
	);
	const present = separators.filter((separator) => rest.includes(separator));
	let normalized: string;
	if (present.length === 0) {
		normalized = rest;
	} else if (present.length === 2) {
		// Dois separadores: o decimal é o que aparece por último, uma única vez; o outro
		// precisa formar agrupamento válido na parte inteira.
		const [first, second] = present as [string, string];
		const decimal = rest.lastIndexOf(first) > rest.lastIndexOf(second) ? first : second;
		const grouping = decimal === first ? second : first;
		if (rest.split(decimal).length !== 2) return undefined;
		const [integerPart = '', fractionPart = ''] = rest.split(decimal);
		if (!isValidGrouping(integerPart, grouping)) return undefined;
		normalized = `${integerPart.replaceAll(grouping, '')}.${fractionPart}`;
	} else {
		const separator = present[0] as string;
		const occurrences = rest.split(separator).length - 1;
		if (separator === decimalSeparator) {
			if (occurrences !== 1) return undefined;
			normalized = rest.replace(separator, '.');
		} else if (occurrences > 1) {
			if (!isValidGrouping(rest, separator)) return undefined;
			normalized = rest.replaceAll(separator, '');
		} else {
			const [integerPart = '', fractionPart = ''] = rest.split(separator);
			const grouping =
				fractionPart.length === 3 &&
				integerPart.length >= 1 &&
				integerPart.length <= 3 &&
				integerPart !== '0';
			normalized = grouping ? integerPart + fractionPart : `${integerPart}.${fractionPart}`;
		}
	}
	if (!/^\d*(\.\d*)?$/.test(normalized) || normalized === '.') return undefined;
	const parsed = Number(normalized);
	if (!Number.isFinite(parsed)) return undefined;
	const signed = negative ? -parsed : parsed;
	return format === 'percent' ? signed / 100 : signed;
}

/**
 * Arredonda como o `Intl.NumberFormat` (halfExpand: empates para longe de zero, também
 * nos negativos) sem o erro binário clássico (`1.005 * 100 = 100.4999…`) e sem quebrar
 * com notação científica: o deslocamento é feito sobre a representação decimal, então
 * `0.0000001` e valores muito grandes não viram `NaN`.
 */
function roundTo(value: number, fractionDigits: number) {
	if (!Number.isFinite(value) || value === 0) return value;
	const sign = value < 0 ? '-' : '';
	const [mantissa = '', exponentText] = Math.abs(value).toString().split('e');
	const exponent = exponentText === undefined ? 0 : Number(exponentText);
	const [integerPart = '', fractionPart = ''] = mantissa.split('.');
	const digits = (integerPart + fractionPart).replace(/^0+/, '');
	if (digits === '') return 0;
	// value = digits × 10^power; escalar por 10^fractionDigits só muda o expoente.
	const power = exponent - fractionPart.length + fractionDigits;
	if (power >= 0) return value;
	const cut = digits.length + power;
	const kept = cut > 0 ? digits.slice(0, cut) : '0';
	const dropped = cut > 0 ? digits.slice(cut) : '0'.repeat(-cut) + digits;
	const rounded = dropped[0] !== undefined && dropped[0] >= '5' ? BigInt(kept) + 1n : BigInt(kept);
	return Number(`${sign}${rounded.toString()}e${-fractionDigits}`);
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
	form,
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
		const parsed = parseText(text, config, format, currency);
		if (parsed === undefined) {
			setInvalid(true);
		} else {
			setInvalid(false);
			emit(parsed);
		}
		onChange?.(event);
	};
	const commitDraft = (): number | null => {
		if (draft === null) return current;
		const parsed = parseText(draft, config, format, currency);
		setDraft(null);
		setInvalid(false);
		// Texto inválido não commita: volta ao valor de quando o campo ganhou foco. O
		// resultado é o mesmo para valor, texto editável e campo oculto.
		const committed = parsed === undefined ? focusValueRef.current : commitValue(parsed);
		emit(committed);
		return committed;
	};
	const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
		commitDraft();
		onBlur?.(event);
	};
	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Enter' && draft !== null) {
			event.preventDefault();
			// Mantém o foco e volta ao texto editável do mesmo valor commitado.
			setDraft(editableText(commitDraft()));
		} else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && !disabled && !readOnly) {
			event.preventDefault();
			const base = parseText(draft ?? '', config, format, currency) ?? current ?? 0;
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
				form={form}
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
					form={form}
					name={name}
					type="hidden"
					value={current === null ? '' : String(current)}
				/>
			) : null}
		</>
	);
}
