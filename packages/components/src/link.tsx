import type { AnchorHTMLAttributes, ElementType, Ref } from 'react';
import { classNames } from './class-names.js';

export interface AdsLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	/** Destination of the link, including relative URLs and fragments. */
	href: string;
	/** Consumer component that forwards anchor attributes and ref to one native anchor. */
	as?: 'a' | Exclude<ElementType, string>;
	/** Ref to the native anchor (React 19 ref as a prop). */
	ref?: Ref<HTMLAnchorElement> | undefined;
}

/** A text link with native navigation and theme-aware styling. */
export function AdsLink({ as: Component = 'a', className, ref, ...props }: AdsLinkProps) {
	return <Component {...props} className={classNames('ads-link', className)} ref={ref} />;
}
