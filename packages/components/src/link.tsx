import { forwardRef, type AnchorHTMLAttributes, type ElementType } from 'react';
import { classNames } from './class-names.js';

export interface AdsLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	/** Destination of the link, including relative URLs and fragments. */
	href: string;
	/** Consumer component that forwards anchor attributes and ref to one native anchor. */
	as?: 'a' | Exclude<ElementType, string>;
}

/** A text link with native navigation and theme-aware styling. */
export const AdsLink = forwardRef<HTMLAnchorElement, AdsLinkProps>(function AdsLink(
	{ as: Component = 'a', className, ...props },
	ref,
) {
	return <Component {...props} className={classNames('ads-link', className)} ref={ref} />;
});
