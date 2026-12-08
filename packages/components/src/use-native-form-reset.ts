'use client';

import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Reconcile composed controls after the browser's cancelable reset action. */
function ownerOf(node: HTMLInputElement | HTMLSelectElement | HTMLDivElement) {
	return 'form' in node ? node.form : node.closest('form');
}

export function useNativeFormReset<T extends HTMLInputElement | HTMLSelectElement | HTMLDivElement>(
	ref: RefObject<T | null>,
	onReset: (input: T) => void,
	formId?: string,
) {
	const latest = useRef(onReset);
	useLayoutEffect(() => {
		latest.current = onReset;
	});

	useLayoutEffect(() => {
		const input = ref.current;
		const form = input && ownerOf(input);
		if (!input || !form) return;
		const pending = new Set<ReturnType<typeof setTimeout>>();
		const handleReset = (event: Event) => {
			// A later listener can still cancel the reset. A task also runs after the
			// native default action, unlike a microtask during browser event dispatch.
			const timer = setTimeout(() => {
				pending.delete(timer);
				if (!event.defaultPrevented && ref.current === input && ownerOf(input) === form) {
					latest.current(input);
				}
			}, 0);
			pending.add(timer);
		};
		form.addEventListener('reset', handleReset);
		return () => {
			form.removeEventListener('reset', handleReset);
			for (const timer of pending) clearTimeout(timer);
		};
	}, [ref, formId]);
}
