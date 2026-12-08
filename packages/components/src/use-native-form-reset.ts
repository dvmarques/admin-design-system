'use client';

import { useLayoutEffect, useRef, type RefObject } from 'react';

type ResetAnchor = HTMLInputElement | HTMLSelectElement | HTMLButtonElement | HTMLDivElement;

function ownerOf(node: ResetAnchor) {
	return 'form' in node ? node.form : node.closest('form');
}

/** Reconcile composed controls after the browser's cancelable reset action. */
export function useNativeFormReset<T extends ResetAnchor>(
	ref: RefObject<T | null>,
	onReset: (input: T) => void,
	formId?: string,
	enabled = true,
) {
	const latest = useRef(onReset);
	useLayoutEffect(() => {
		latest.current = onReset;
	});

	useLayoutEffect(() => {
		if (!enabled) return;
		const root = ref.current?.getRootNode();
		if (!root) return;
		const pending = new Set<ReturnType<typeof setTimeout>>();
		const handleReset = (event: Event) => {
			const input = ref.current;
			const form = input && ownerOf(input);
			if (!input || !form || event.target !== form) return;
			// A later listener can still cancel the reset. Reconcile after the native default action.
			const timer = setTimeout(() => {
				pending.delete(timer);
				if (!event.defaultPrevented && ref.current === input && ownerOf(input) === form) {
					latest.current(input);
				}
			}, 0);
			pending.add(timer);
		};
		// Observe the actual owner at event time, including a form inserted or reassigned later.
		root.addEventListener('reset', handleReset, true);
		return () => {
			root.removeEventListener('reset', handleReset, true);
			for (const timer of pending) clearTimeout(timer);
		};
	}, [ref, formId, enabled]);
}
