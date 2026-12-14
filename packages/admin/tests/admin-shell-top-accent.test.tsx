import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AdsAdminShell } from '../src/index.js';

describe('AdsAdminShell.Header topAccent', () => {
	it('preserves the DOM and consumer styles when enabling or removing the stripe', () => {
		const { rerender } = render(
			<AdsAdminShell.Header className="custom" style={{ color: 'red' }}>
				<button>Action</button>
			</AdsAdminShell.Header>,
		);
		const header = screen.getByRole('banner');
		const button = screen.getByRole('button', { name: 'Action' });
		expect(header).not.toHaveClass('ads-admin-shell-header--top-accent');

		rerender(
			<AdsAdminShell.Header
				className="custom"
				style={{ color: 'red' }}
				topAccent={{ color: '#123456', height: 4 }}
			>
				<button>Action</button>
			</AdsAdminShell.Header>,
		);
		expect(header).toHaveClass('custom', 'ads-admin-shell-header--top-accent');
		expect(header).not.toHaveAttribute('topAccent');
		expect(header.style.getPropertyValue('--_ads-header-accent-color')).toBe('#123456');
		expect(header.style.getPropertyValue('--_ads-header-accent-height')).toBe('4px');
		expect(header.style.color).toBe('red');
		expect(header.children).toHaveLength(1);
		expect(header.firstElementChild).toBe(button);

		rerender(
			<AdsAdminShell.Header topAccent={{ color: 'var(--ads-color-primary)', height: '0.5rem' }}>
				<button>Action</button>
			</AdsAdminShell.Header>,
		);
		expect(header.style.getPropertyValue('--_ads-header-accent-height')).toBe('0.5rem');

		rerender(
			<AdsAdminShell.Header>
				<button>Action</button>
			</AdsAdminShell.Header>,
		);
		expect(header).not.toHaveClass('ads-admin-shell-header--top-accent');
		expect(header.style.getPropertyValue('--_ads-header-accent-color')).toBe('');
		expect(header.firstElementChild).toBe(button);
	});
});
