import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AdsField, AdsNumberInput } from '@dvmarques/admin-ds-components';

const meta = {
	title: 'Forms/Number input',
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'AdsNumberInput é a entrada numérica/monetária do design system: formata com Intl.NumberFormat (moeda BRL por padrão, percentual, decimal ou inteiro), emite o valor numérico em onValueChange (null quando vazio) e segue o locale do AdsProvider. Percentual usa fração: 0.15 exibe 15%. Durante a edição o texto é tolerante (vírgula ou ponto, colagem com símbolo e milhar); no blur ou Enter o valor é arredondado às casas do formato, limitado a min/max e reformatado. Setas ↑/↓ aplicam step. Todos os dados desta página são fictícios.',
			},
		},
	},
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Currency: Story = {
	render: () => {
		function Example() {
			const [value, setValue] = useState<number | null>(1234.5);
			return (
				<div className="flex max-w-sm flex-col gap-3">
					<AdsField description="Cole um valor como R$ 1.234,56 para testar." label="Valor">
						<AdsNumberInput format="currency" onValueChange={setValue} value={value} />
					</AdsField>
					<p className="m-0 text-sm">Valor numérico: {value === null ? 'null (vazio)' : value}</p>
				</div>
			);
		}
		return <Example />;
	},
};

export const Percent: Story = {
	render: () => {
		function Example() {
			const [value, setValue] = useState<number | null>(0.15);
			return (
				<div className="flex max-w-sm flex-col gap-3">
					<AdsField description="O valor é a fração: 0.15 exibe 15%." label="Desconto">
						<AdsNumberInput
							format="percent"
							max={1}
							maximumFractionDigits={1}
							min={0}
							onValueChange={setValue}
							value={value}
						/>
					</AdsField>
					<p className="m-0 text-sm">Fração: {value === null ? 'null (vazio)' : value}</p>
				</div>
			);
		}
		return <Example />;
	},
};

export const DecimalAndInteger: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-3">
			<AdsField label="Peso (kg)">
				<AdsNumberInput defaultValue={72.5} maximumFractionDigits={2} min={0} />
			</AdsField>
			<AdsField description="Setas ↑/↓ ajustam de 1 em 1." label="Quantidade">
				<AdsNumberInput defaultValue={3} format="integer" min={0} />
			</AdsField>
		</div>
	),
};

export const States: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-3">
			<AdsField error="Informe um valor maior que zero." label="Com erro" validationState="error">
				<AdsNumberInput defaultValue={0} format="currency" />
			</AdsField>
			<AdsField label="Desabilitado">
				<AdsNumberInput defaultValue={99.9} disabled format="currency" />
			</AdsField>
			<AdsField label="Somente leitura">
				<AdsNumberInput defaultValue={99.9} format="currency" readOnly />
			</AdsField>
		</div>
	),
};
