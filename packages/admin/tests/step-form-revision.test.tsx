import { act, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { StrictMode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AdsStepForm, type AdsStepFormLabels, type AdsStepFormProps } from '../src/index.js';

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
	labels,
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
			{...(labels ? { labels } : {})}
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
const flushStatus = () => act(() => new Promise<void>((resolve) => queueMicrotask(resolve)));
const form = () => screen.getByRole('form', { name: 'Fluxo externo' });
const indicator = () => within(screen.getByRole('list', { name: 'Etapas' }));

const legacyLabels = (): AdsStepFormLabels => ({
	stepsLabel: 'Etapas',
	stepOf: 'Etapa {current} de {total}',
	stepAnnouncement: 'Etapa {current}: {label}',
	completed: 'concluída',
	current: 'etapa atual',
	upcoming: 'pendente',
	back: 'Voltar',
	next: 'Próxima',
	submit: 'Confirmar',
	cancel: 'Cancelar',
	invalidStep: 'Corrija os campos.',
	validating: 'Validando…',
});

describe('AdsStepForm explicit validation revision', () => {
	it('uses default revision labels when requiresRevision and revalidate are undefined', async () => {
		const labels = {
			...legacyLabels(),
			requiresRevision: undefined,
			revalidate: undefined,
		};
		const { rerender } = render(<Wizard activeStepId="c" labels={labels} />);
		rerender(<Wizard activeStepId="c" labels={labels} revision={1} />);
		expect(indicator().getByRole('button', { name: /Dados.*requer revisão/ })).toBeVisible();
		submit();
		await flushStatus();
		expect(screen.getByRole('status')).toHaveTextContent(
			'Revise a etapa Dados antes de continuar.',
		);
	});

	it('accepts legacy labels and custom revision text', async () => {
		const labels = legacyLabels();
		const { rerender } = render(<Wizard activeStepId="c" labels={labels} />);
		rerender(<Wizard activeStepId="c" labels={labels} revision={1} />);
		expect(indicator().getByRole('button', { name: /Dados.*requer revisão/ })).toBeVisible();
		const customLabels = {
			...labels,
			requiresRevision: 'revalidar',
			revalidate: 'Revise {label}.',
		};
		rerender(<Wizard activeStepId="c" labels={customLabels} revision={1} />);
		expect(indicator().getByRole('button', { name: /Dados.*revalidar/ })).toBeVisible();
		submit();
		await flushStatus();
		expect(screen.getByRole('status')).toHaveTextContent('Revise Dados.');
		expect(form()).not.toHaveAttribute('aria-busy');
	});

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
		expect(indicator().getByRole('button', { name: /Dados.*requer revisão/ })).toBeVisible();
		submit();
		expect(onActiveStepChange).toHaveBeenCalledTimes(1);
		expect(onActiveStepChange).toHaveBeenCalledWith('a');
		expect(validateC).toHaveBeenCalledTimes(1);
		expect(screen.getByRole('heading', { name: 'Revisão' })).toBeVisible();
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it('announces revalidation when confirm redirects to an invalidated earlier step', () => {
		const onActiveStepChange = vi.fn();
		const onSubmit = vi.fn();
		let activeStepId = 'a';
		const change = (id: string) => {
			activeStepId = id;
			onActiveStepChange(id);
		};
		const props = (revision = 0) => ({
			activeStepId,
			onActiveStepChange: change,
			onSubmit,
			revision,
		});
		const { rerender } = render(<Wizard {...props()} />);
		next();
		rerender(<Wizard {...props()} />);
		next();
		rerender(<Wizard {...props()} />);
		rerender(<Wizard {...props(1)} />);
		submit();
		expect(onActiveStepChange).toHaveBeenCalledWith('a');
		rerender(<Wizard {...props(1)} />);
		expect(screen.getByRole('status')).toHaveTextContent(
			'Revise a etapa Dados antes de continuar. Etapa 1 de 3: Dados',
		);
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it('keeps the revalidate announcement when activeStepId does not change yet', async () => {
		const onActiveStepChange = vi.fn();
		const onSubmit = vi.fn();
		const base = { onSubmit, onActiveStepChange };
		const { rerender } = render(<Wizard {...base} activeStepId="a" />);
		next();
		rerender(<Wizard {...base} activeStepId="b" />);
		next();
		rerender(<Wizard {...base} activeStepId="c" />);
		rerender(<Wizard {...base} activeStepId="c" revision={1} />);
		submit();
		rerender(<Wizard {...base} activeStepId="c" revision={1} />);
		await flushStatus();
		expect(onActiveStepChange).toHaveBeenCalledWith('a');
		expect(screen.getByRole('status')).toHaveTextContent(
			'Revise a etapa Dados antes de continuar.',
		);
		expect(screen.getByRole('heading', { name: 'Revisão' })).toBeVisible();
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it('re-announces revalidate on repeated submit while the step is unchanged', async () => {
		const onActiveStepChange = vi.fn();
		const onSubmit = vi.fn();
		const base = { onSubmit, onActiveStepChange };
		const { rerender } = render(<Wizard {...base} activeStepId="a" />);
		next();
		rerender(<Wizard {...base} activeStepId="b" />);
		next();
		rerender(<Wizard {...base} activeStepId="c" />);
		rerender(<Wizard {...base} activeStepId="c" revision={1} />);
		submit();
		await flushStatus();
		expect(screen.getByRole('status')).toHaveTextContent(
			'Revise a etapa Dados antes de continuar.',
		);
		submit();
		rerender(<Wizard {...base} activeStepId="c" revision={1} />);
		await flushStatus();
		expect(onActiveStepChange.mock.calls.filter(([id]) => id === 'a')).toHaveLength(2);
		expect(screen.getByRole('status')).toHaveTextContent(
			'Revise a etapa Dados antes de continuar.',
		);
	});

	it('drops a stale revalidate prompt when navigation lands on another step', () => {
		const onActiveStepChange = vi.fn();
		const onSubmit = vi.fn();
		const base = { onSubmit, onActiveStepChange, revision: 1 as const };
		const { rerender } = render(<Wizard {...base} activeStepId="a" />);
		next();
		rerender(<Wizard {...base} activeStepId="b" />);
		next();
		rerender(<Wizard {...base} activeStepId="c" />);
		submit();
		rerender(<Wizard {...base} activeStepId="b" />);
		expect(screen.getByRole('status')).toHaveTextContent('Etapa 2 de 3: Notas');
		expect(screen.getByRole('status')).not.toHaveTextContent('Revise a etapa Dados');
	});

	it('does not prepend revalidate when the target step no longer needs it', () => {
		const onActiveStepChange = vi.fn();
		const onSubmit = vi.fn();
		const base = { onSubmit, onActiveStepChange };
		const { rerender } = render(<Wizard {...base} activeStepId="a" />);
		next();
		rerender(<Wizard {...base} activeStepId="b" />);
		next();
		rerender(<Wizard {...base} activeStepId="c" />);
		rerender(<Wizard {...base} activeStepId="c" revision={1} />);
		submit();
		rerender(<Wizard {...base} activeStepId="a" revision={1} />);
		expect(screen.getByRole('status')).toHaveTextContent('Revise a etapa Dados');
		next();
		rerender(<Wizard {...base} activeStepId="b" revision={1} />);
		rerender(<Wizard {...base} activeStepId="a" revision={1} />);
		expect(screen.getByRole('status')).toHaveTextContent('Etapa 1 de 3: Dados');
		expect(screen.getByRole('status')).not.toHaveTextContent('Revise a etapa Dados');
	});

	it('silently revalidates an invalid step when its revision changes, without moving focus', async () => {
		let valid = false;
		const validateA = () => valid;
		const onActiveStepChange = vi.fn();
		const base = { onActiveStepChange, validateA };
		const { rerender } = render(<Wizard {...base} revision={0} />);
		next();
		expect(screen.getByRole('alert')).toBeVisible();
		const button = screen.getByRole('button', { name: 'Próxima' });
		button.focus();
		valid = true;
		rerender(<Wizard {...base} revision={1} />);
		expect(screen.queryByRole('alert')).toBeNull();
		expect(button).toHaveFocus();
		expect(onActiveStepChange).not.toHaveBeenCalled();
	});

	it('discards stale silent revalidations when revision changes again before resolve', async () => {
		const first = deferred();
		const second = deferred();
		let attempt = 0;
		let valid = false;
		const validateA = () => {
			if (!valid) return false;
			return (attempt++ === 0 ? first : second).promise;
		};
		const onActiveStepChange = vi.fn();
		const base = { onActiveStepChange, validateA };
		const { rerender } = render(<Wizard {...base} revision={0} />);
		next();
		expect(screen.getByRole('alert')).toBeVisible();
		const button = screen.getByRole('button', { name: 'Próxima' });
		button.focus();
		valid = true;
		rerender(<Wizard {...base} revision={1} />);
		rerender(<Wizard {...base} revision={2} />);
		await act(async () => first.resolve(true));
		expect(screen.getByRole('alert')).toBeVisible();
		await act(async () => second.resolve(true));
		expect(screen.queryByRole('alert')).toBeNull();
		expect(button).toHaveFocus();
	});

	it('runs silent revalidation after commit when the validator updates consumer state', () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		try {
			function ConsumerWizard() {
				const [valid, setValid] = useState(false);
				const [checks, setChecks] = useState(0);
				return (
					<>
						<p>Verificações: {checks}</p>
						<button onClick={() => setValid(true)} type="button">
							Corrigir dados
						</button>
						<Wizard
							revision={valid ? 1 : 0}
							validateA={() => {
								setChecks((count) => count + 1);
								return valid;
							}}
						/>
					</>
				);
			}
			render(<ConsumerWizard />);
			next();
			expect(screen.getByRole('alert')).toBeVisible();
			fireEvent.click(screen.getByRole('button', { name: 'Corrigir dados' }));
			expect(screen.queryByRole('alert')).toBeNull();
			expect(screen.getByText(/Verificações:/)).toHaveTextContent('Verificações: 2');
			expect(error.mock.calls.flat().join(' ')).not.toContain('Cannot update a component');
		} finally {
			error.mockRestore();
		}
	});

	it('silently revalidates asynchronously under StrictMode', async () => {
		const gate = deferred();
		let valid = false;
		const validateA = vi.fn(() => (valid ? gate.promise : false));
		const base = { validateA };
		const { rerender } = render(
			<StrictMode>
				<Wizard {...base} revision={0} />
			</StrictMode>,
		);
		next();
		expect(screen.getByRole('alert')).toBeVisible();
		valid = true;
		rerender(
			<StrictMode>
				<Wizard {...base} revision={1} />
			</StrictMode>,
		);
		expect(validateA).toHaveBeenCalledTimes(2);
		await act(async () => gate.resolve(true));
		expect(screen.queryByRole('alert')).toBeNull();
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
