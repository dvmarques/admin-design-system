'use client';

import { useRef, useState } from 'react';
import { AdsStepForm, type AdsStepFormLabels } from '@dvmarques/admin-ds-admin';
import { AdsButton, AdsInput } from '@dvmarques/admin-ds-components';

// A complete labels object from before validationRevision must still typecheck.
const labels: AdsStepFormLabels = {
	stepsLabel: 'Etapas',
	stepOf: 'Etapa {current} de {total}',
	stepAnnouncement: 'Etapa {current} de {total}: {label}',
	completed: 'concluída',
	current: 'etapa atual',
	upcoming: 'pendente',
	back: 'Voltar',
	next: 'Próxima',
	submit: 'Confirmar',
	cancel: 'Cancelar',
	invalidStep: 'Corrija os campos desta etapa para continuar.',
	validating: 'Validando a etapa…',
};

export default function StepFormRevisionPage() {
	const [step, setStep] = useState('a');
	const [revision, setRevision] = useState(0);
	const [submitted, setSubmitted] = useState(0);
	const [resolved, setResolved] = useState(0);
	const pending = useRef<Array<(valid: boolean) => void>>([]);

	function validateFinal() {
		return new Promise<boolean>((resolve) => pending.current.push(resolve));
	}

	function resolveOldest() {
		const resolve = pending.current.shift();
		if (!resolve) return;
		resolve(true);
		setResolved((count) => count + 1);
	}

	return (
		<main className="ads-layout-container ads-layout-page ads-layout-stack">
			<h1>Revisão externa de etapas</h1>
			<AdsButton type="button" onClick={() => setRevision((count) => count + 1)}>
				Alterar dados externos
			</AdsButton>
			<AdsButton onClick={resolveOldest}>Resolver validação</AdsButton>
			<p>Validações resolvidas: {resolved}</p>
			<p>Confirmações: {submitted}</p>
			<AdsStepForm
				activeStepId={step}
				aria-label="Fluxo de revisão"
				labels={labels}
				onActiveStepChange={setStep}
				onSubmit={() => setSubmitted((count) => count + 1)}
				steps={[
					{
						id: 'a',
						label: 'Dados',
						content: <p>Revisão: {revision}</p>,
						validationRevision: revision,
					},
					{ id: 'b', label: 'Notas', content: <AdsInput aria-label="Nota" /> },
					{
						id: 'c',
						label: 'Confirmação',
						content: <AdsInput aria-label="Observação final" />,
						validate: validateFinal,
					},
				]}
			/>
		</main>
	);
}
