import { useCallback, type Ref, type RefCallback, type RefObject } from 'react';

/**
 * Atribui `node` a um ref externo (objeto ou callback) e devolve a função de
 * cleanup que um callback ref do React 19 pode retornar, para ser preservada
 * por quem combina refs em vez de descartada.
 */
export function assignRef<T>(ref: Ref<T> | undefined, node: T | null): (() => void) | undefined {
	if (typeof ref === 'function') {
		const cleanup = ref(node);
		return typeof cleanup === 'function' ? cleanup : undefined;
	}
	if (ref) (ref as { current: T | null }).current = node;
	return undefined;
}

/** Desanexa um ref externo: cleanup do consumidor quando houver, senão `null`. */
export function detachRef<T>(ref: Ref<T> | undefined, cleanup: (() => void) | undefined) {
	if (cleanup) cleanup();
	else assignRef(ref, null);
}

/**
 * Callback ref que mantém o ref interno e o externo apontando ao mesmo nó,
 * preservando o cleanup de um callback externo (React 19) e limpando os dois
 * na troca de ref ou no unmount.
 */
export function useCombinedRef<T>(
	internalRef: RefObject<T | null>,
	externalRef: Ref<T> | undefined,
): RefCallback<T> {
	return useCallback(
		(node: T | null) => {
			internalRef.current = node;
			if (!node) {
				assignRef(externalRef, null);
				return undefined;
			}
			const cleanup = assignRef(externalRef, node);
			return () => {
				internalRef.current = null;
				detachRef(externalRef, cleanup);
			};
		},
		[internalRef, externalRef],
	);
}
