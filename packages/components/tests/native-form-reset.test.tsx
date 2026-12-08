import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AdsCheckbox, AdsInput, AdsRadio, AdsSwitch, AdsTextarea } from '../src/index.js';

describe('Reset native form controls in React 19', () => {
	it('preserves updated controlled values and checked state in the associated form', async () => {
		const change = vi.fn();
		const fields = (changed: boolean) => (
			<>
				<form id="owner" />
				<AdsInput
					aria-label="Text"
					form="owner"
					name="text"
					onChange={change}
					value={changed ? 'b' : 'a'}
				/>
				<AdsTextarea
					aria-label="Area"
					form="owner"
					name="area"
					onChange={change}
					value={changed ? 'b' : 'a'}
				/>
				<AdsCheckbox label="Check" form="owner" name="check" onChange={change} checked={changed} />
				<AdsSwitch label="Switch" form="owner" name="switch" onChange={change} checked={changed} />
				<AdsRadio
					label="A"
					form="owner"
					name="radio"
					onChange={change}
					checked={!changed}
					value="a"
				/>
				<AdsRadio
					label="B"
					form="owner"
					name="radio"
					onChange={change}
					checked={changed}
					value="b"
				/>
			</>
		);
		const { container, rerender } = render(fields(false));
		rerender(fields(true));
		const form = container.querySelector('form')!;
		await act(async () => {
			form.reset();
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
		expect([...new FormData(form).entries()]).toEqual([
			['text', 'b'],
			['area', 'b'],
			['check', 'on'],
			['switch', 'on'],
			['radio', 'b'],
		]);
		expect(change).not.toHaveBeenCalled();
	});

	it('leaves native defaults and cancelable reset behavior to the browser', async () => {
		const change = vi.fn();
		const { container } = render(
			<form>
				<AdsInput aria-label="Text" defaultValue="a" name="text" onChange={change} />
				<AdsCheckbox label="Check" defaultChecked name="check" onChange={change} />
				<AdsSwitch label="Switch" defaultChecked name="switch" onChange={change} />
			</form>,
		);
		const form = container.querySelector('form')!;
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'b' } });
		fireEvent.click(screen.getByRole('checkbox', { name: 'Check' }));
		fireEvent.click(screen.getByRole('checkbox', { name: 'Switch' }));
		change.mockClear();
		form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
		form.reset();
		expect([...new FormData(form).entries()]).toEqual([['text', 'b']]);
		form.reset();
		await waitFor(() =>
			expect([...new FormData(form).entries()]).toEqual([
				['text', 'a'],
				['check', 'on'],
				['switch', 'on'],
			]),
		);
		expect(change).not.toHaveBeenCalled();
	});
});
