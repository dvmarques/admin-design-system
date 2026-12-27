'use client';

import { AdsContext, type AdsContextState } from '@dvmarques/admin-ds-components';
import { useContext } from 'react';

/** Interno: estado bruto do `AdsProvider` ancestral, ou `null` sem provider. */
export function useAdsProviderState(): AdsContextState | null {
	return useContext(AdsContext);
}

type LabelOverrides = Record<string, unknown>;

/**
 * Interno: mescla labels por chave (defaults < provider < prop local); `undefined` nunca
 * sobrescreve um nível anterior. Espelha o helper interno de `components`, que não é exportado
 * pela entrada pública do pacote.
 */
export function resolveAdsLabels<T extends object>(
	defaults: T,
	...overrides: readonly (NoInfer<Partial<T>> | undefined)[]
): T {
	const merged: LabelOverrides = { ...(defaults as LabelOverrides) };
	for (const override of overrides) {
		if (!override) continue;
		for (const [key, value] of Object.entries(override as LabelOverrides)) {
			if (value !== undefined) merged[key] = value;
		}
	}
	return merged as T;
}
