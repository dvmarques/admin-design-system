import { act, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { AdsStepForm, type AdsStepFormProps } from '../src/index.js';

function deferred() {
	let resolve!: (value: boolean) => void;
	let reject!: (reason: Error) => void;
	const promise = new Promise<boolean>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
}

function Wizard({
	activeStepId = 'a',
	revision = 0,
	onActiveStepChange = () => {},
	onSubmit = () => {},
	validateA = () => true,
	validateC = () => true,
}: Partial<Omit<AdsStepFormProps, 'steps'>> & {
	revision?: number;
	validateA?: () => boolean | Promise<boolean>;
	validateC?: () => boolean | Promise<boolean>;
}) {
	return (
		<AdsStepForm
			activeStepId={activeStepId}
			aria-label="Fluxo externo"
			onActiveStepChange={onActiveStepChange}
			onSubmit={onSubmit}
			steps={[
				{
					id: 'a',
					label: 'Dados',
					content: <p>Seleção externa</p>,
					validate: validateA,
					validationRevision: revision,
				},
				{ id: 'b', label: 'Notas', content: null },
				{ id: 'c', label: 'Revisão', content: null, validate: validateC },
			]}
		/>
	);
}

const next = () => fireEvent.click(screen.getByRole('button', { name: 'Próxima' }));
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
const form = () => screen.getByRole('form', { name: 'Fluxo externo' });
const indicator = () => within(screen.getByRole('list', { name: 'Etapas' }));

describe('AdsStepForm explicit validation revision', () => {
	it('invalidates an already validated step and its downstream marks', () => {
		const onActiveStepChange = vi.fn();
		const { rerender } = render(<Wizard onActiveStepChange={onActiveStepChange} />);
		next();
		rerender(<Wizard activeStepId="b" onActiveStepChange={onActiveStepChange} />);
		next();
		rerender(<Wizard onActiveStepChange={onActiveStepChange} />);
		expect(indicator().getByRole('button', { name: /Revisão/ })).toBeVisible();
		rerender(<Wizard onActiveStepChange={onActiveStepChange} revision={1} />);
		expect(indicator().queryByRole('button', { name: /Notas/ })).toBeNull();
		expect(indicator().queryByRole('button', { name: /Revisão/ })).toBeNull();
		next();
		expect(onActiveStepChange).toHaveBeenLastCalledWith('b');
		expect(indicator().getByRole('button', { name: /Notas/ })).toBeVisible();
		expect(indicator().queryByRole('button', { name: /Revisão/ })).toBeNull();
	});

	it('keeps unchanged revisions valid even with new step objects during validation', async () => {
		const gate = deferred();
		const onActiveStepChange = vi.fn();
		const validateA = () => gate.promise;
		const { rerender } = render(
			<Wizard onActiveStepChange={onActiveStepChange} validateA={validateA} />,
		);
		next();
		rerender(<Wizard onActiveStepChange={onActiveStepChange} validateA={validateA} />);
		expect(form()).toHaveAttribute('aria-busy', 'true');
		await act(async () => gate.resolve(true));
		expect(onActiveStepChange).toHaveBeenCalledTimes(1);
		expect(onActiveStepChange).toHaveBeenCalledWith('b');
	});

	it('discards stale resolutions and rejects after a newer validation starts', async () => {
		const first = deferred();
		const second = deferred();
		const third = deferred();
		const validateA = vi
			.fn<() => Promise<boolean>>()
			.mockReturnValueOnce(first.promise)
			.mockReturnValueOnce(second.promise)
			.mockReturnValueOnce(third.promise);
		const onActiveStepChange = vi.fn();
		const props = { onActiveStepChange, validateA };
		const { rerender } = render(<Wizard {...props} />);
		next();
		rerender(<Wizard {...props} revision={1} />);
		expect(form()).not.toHaveAttribute('aria-busy');
		next();
		await act(async () => first.resolve(true));
		expect(form()).toHaveAttribute('aria-busy', 'true');
		expect(onActiveStepChange).not.toHaveBeenCalled();
		rerender(<Wizard {...props} revision={2} />);
		next();
		await act(async () => third.resolve(true));
		await act(async () => second.reject(new Error('obsoleto')));
		expect(onActiveStepChange).toHaveBeenCalledTimes(1);
		expect(onActiveStepChange).toHaveBeenCalledWith('b');
		expect(screen.queryByRole('alert')).toBeNull();
		expect(form()).not.toHaveAttribute('aria-busy');
	});

	it('discards final validation and requests revalidation of an earlier step', async () => {
		const gate = deferred();
		const onSubmit = vi.fn();
		const onActiveStepChange = vi.fn();
		const validateC = vi.fn(() => gate.promise);
		const props = { onSubmit, onActiveStepChange, validateC };
		const { rerender } = render(<Wizard {...props} activeStepId="c" />);
		submit();
		expect(form()).toHaveAttribute('aria-busy', 'true');
		rerender(<Wizard {...props} activeStepId="c" revision={1} />);
		expect(form()).not.toHaveAttribute('aria-busy');
		await act(async () => gate.resolve(true));
		expect(onSubmit).not.toHaveBeenCalled();
		expect(onActiveStepChange).not.toHaveBeenCalled();
		expect(indicator().getByRole('button', { name: /Dados.*pendente/ })).toBeVisible();
		submit();
		expect(onActiveStepChange).toHaveBeenCalledTimes(1);
		expect(onActiveStepChange).toHaveBeenCalledWith('a');
		expect(validateC).toHaveBeenCalledTimes(1);
		expect(screen.getByRole('heading', { name: 'Revisão' })).toBeVisible();
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it('preserves focus and accessible controls when an external revision cancels busy', async () => {
		const gate = deferred();
		const validateA = () => gate.promise;
		const { container, rerender } = render(<Wizard validateA={validateA} />);
		const button = screen.getByRole('button', { name: 'Próxima' });
		button.focus();
		next();
		rerender(<Wizard revision={1} validateA={validateA} />);
		expect(button).toHaveFocus();
		expect(button).not.toHaveAttribute('aria-disabled');
		expect(form()).not.toHaveAttribute('aria-busy');
		const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
		expect(results.violations.map((violation) => violation.id)).toEqual([]);
	});
});
