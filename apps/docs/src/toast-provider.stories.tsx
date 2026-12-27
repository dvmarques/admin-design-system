import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
	AdsButton,
	AdsField,
	AdsSelect,
	AdsToastProvider,
	useAdsToast,
	type AdsToastPosition,
} from '@dvmarques/admin-ds-components';

const meta = {
	title: 'Feedback/ToastProvider',
	component: AdsToastProvider,
	// `children` é obrigatório na API; as stories compõem a subárvore no `render`.
	args: { children: null },
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Pilha imperativa de toasts com fila, auto-dismiss com pausa em hover/foco, ação opcional e atualização no lugar. Monte uma vez na raiz e dispare com useAdsToast; o AdsToast declarativo continua funcionando sem provider. Com um modal aberto, F6/Shift+F6 alterna o foco entre o modal e as notificações.',
			},
		},
	},
} satisfies Meta<typeof AdsToastProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

function VariantButtons() {
	const toast = useAdsToast();
	return (
		<div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
			<AdsButton onClick={() => toast.info('Sincronização agendada para as 18h.')}>Info</AdsButton>
			<AdsButton onClick={() => toast.success('Registro salvo com sucesso.')}>Sucesso</AdsButton>
			<AdsButton onClick={() => toast.warning('A sessão expira em 5 minutos.')}>Aviso</AdsButton>
			<AdsButton onClick={() => toast.error('Falha ao salvar. Tente novamente.')}>Erro</AdsButton>
			<AdsButton
				onClick={() => {
					for (let index = 1; index <= 6; index += 1) {
						toast.info(`Notificação ${index} da fila`, { duration: 4000 });
					}
				}}
				variant="secondary"
			>
				Disparar 6 (fila)
			</AdsButton>
		</div>
	);
}

export const VariantsAndQueue: Story = {
	render: () => (
		<AdsToastProvider>
			<VariantButtons />
		</AdsToastProvider>
	),
};

function LoadingButton() {
	const toast = useAdsToast();
	const [result, setResult] = useState('Nenhuma operação ainda');
	return (
		<div style={{ display: 'grid', gap: '0.75rem' }}>
			<AdsButton
				onClick={() => {
					const id = toast.info('Salvando registro…', { dismissible: false, duration: null });
					window.setTimeout(() => {
						toast.update(id, { message: 'Registro salvo.', variant: 'success' });
						setResult('Operação concluída');
					}, 1500);
				}}
			>
				Salvar com carregamento
			</AdsButton>
			<p role="status">{result}</p>
		</div>
	);
}

export const LoadingToSuccess: Story = {
	render: () => (
		<AdsToastProvider>
			<LoadingButton />
		</AdsToastProvider>
	),
};

function UndoButton() {
	const toast = useAdsToast();
	const [items, setItems] = useState(['Ana Souza', 'Bia Lima', 'Caio Prado']);
	return (
		<div style={{ display: 'grid', gap: '0.75rem' }}>
			<ul>
				{items.map((item) => (
					<li key={item}>{item}</li>
				))}
			</ul>
			<AdsButton
				disabled={items.length === 0}
				onClick={() => {
					const [removed, ...rest] = items;
					setItems(rest);
					toast.success(`${removed} foi removido.`, {
						action: { label: 'Desfazer', onAction: () => setItems(items) },
						duration: 8000,
					});
				}}
				variant="secondary"
			>
				Remover primeiro
			</AdsButton>
		</div>
	);
}

export const ActionUndo: Story = {
	render: () => (
		<AdsToastProvider>
			<UndoButton />
		</AdsToastProvider>
	),
};

const positions: AdsToastPosition[] = [
	'top-left',
	'top-center',
	'top-right',
	'bottom-left',
	'bottom-center',
	'bottom-right',
];

function PositionControls({
	onPositionChange,
	position,
}: {
	onPositionChange: (position: AdsToastPosition) => void;
	position: AdsToastPosition;
}) {
	const toast = useAdsToast();
	return (
		<div style={{ display: 'grid', gap: '0.75rem', maxWidth: '20rem' }}>
			<AdsField label="Posição da pilha">
				<AdsSelect
					onChange={(event) => onPositionChange(event.target.value as AdsToastPosition)}
					value={position}
				>
					{positions.map((value) => (
						<option key={value} value={value}>
							{value}
						</option>
					))}
				</AdsSelect>
			</AdsField>
			<AdsButton onClick={() => toast.success(`Pilha em ${position}.`, { duration: null })}>
				Mostrar notificação
			</AdsButton>
		</div>
	);
}

export const Positions: Story = {
	render: function PositionsStory() {
		const [position, setPosition] = useState<AdsToastPosition>('bottom-right');
		return (
			<AdsToastProvider position={position}>
				<PositionControls onPositionChange={setPosition} position={position} />
			</AdsToastProvider>
		);
	},
};
