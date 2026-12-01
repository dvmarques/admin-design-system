import { createRef, forwardRef, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AdsLink } from '../src/index.js';

describe('AdsLink', () => {
	it('preserves native anchor attributes and forwards ref without imposing a target', () => {
		const ref = createRef<HTMLAnchorElement>();
		render(
			<AdsLink href="/details" ref={ref} className="custom" aria-current="page">
				Details
			</AdsLink>,
		);
		const link = screen.getByRole('link', { name: 'Details' });
		expect(link).toHaveAttribute('href', '/details');
		expect(link).toHaveAttribute('aria-current', 'page');
		expect(link).not.toHaveAttribute('target');
		expect(link).toHaveClass('ads-link', 'custom');
		expect(ref.current).toBe(link);
	});

	it('preserves external link behavior and activates with Enter', async () => {
		const click = vi.fn((event: MouseEvent<HTMLAnchorElement>) => event.preventDefault());
		render(
			<AdsLink href="https://example.com" target="_blank" rel="noopener" onClick={click}>
				External
			</AdsLink>,
		);
		const user = userEvent.setup();
		const link = screen.getByRole('link', { name: 'External' });
		expect(link).toHaveAttribute('target', '_blank');
		expect(link).toHaveAttribute('rel', 'noopener');
		await user.tab();
		expect(link).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(click).toHaveBeenCalledTimes(1);
	});

	it('composes with a consumer router without nesting anchors', () => {
		const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(
			function RouterLink(props, ref) {
				return <a {...props} data-router="true" ref={ref} />;
			},
		);
		const ref = createRef<HTMLAnchorElement>();
		const { container } = render(
			<AdsLink as={RouterLink} href="/route" ref={ref}>
				Route
			</AdsLink>,
		);
		const link = screen.getByRole('link', { name: 'Route' });
		expect(container.querySelectorAll('a')).toHaveLength(1);
		expect(link).toHaveClass('ads-link');
		expect(link).toHaveAttribute('data-router', 'true');
		expect(link).toHaveAttribute('href', '/route');
		expect(ref.current).toBe(link);
	});
});
