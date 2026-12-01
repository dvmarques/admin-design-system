import Link from 'next/link';
import { AdsLink, AdsPageHeader, AdsTypography } from '@dvmarques/admin-ds-components';

const scenarios = [
	{
		id: 'consulta',
		title: 'Consulta e dados',
		description: 'Filtros, tabela, paginação, ações e estados de carregamento e erro.',
		href: '/exemplos/composicao-semantica/consulta',
		action: 'Abrir consulta',
	},
	{
		id: 'formulario',
		title: 'Formulário',
		description: 'Seções, validação, campo desabilitado e ações do formulário.',
		href: '/exemplos/composicao-semantica/formulario',
		action: 'Abrir formulário',
	},
	{
		id: 'dashboard',
		title: 'Indicadores e resumos',
		description: 'Cards para métricas e resumos, sem card externo envolvendo toda a página.',
		href: '/exemplos/composicao-semantica/dashboard',
		action: 'Abrir indicadores',
	},
] as const;

export default function IntegratedAdminPage() {
	return (
		<div className="demo-page">
			<div className="ads-layout-container ads-layout-page demo-semantic-page">
				<AdsPageHeader
					title="Integração administrativa ADS"
					description="Cenários integrados com dados fictícios, APIs públicas e CSS compilado. O cabeçalho, a sidebar e o controle de tema pertencem ao shell compartilhado da aplicação."
				/>
				<p>
					<AdsLink as={Link} href="/catalogo/link">
						Exemplo de links de texto
					</AdsLink>
				</p>
				<nav aria-label="Cenários integrados">
					<ul className="ads-layout-stack">
						{scenarios.map((scenario) => (
							<li key={scenario.id}>
								<section aria-labelledby={`cenario-${scenario.id}`} className="ads-layout-stack">
									<AdsTypography as="h2" id={`cenario-${scenario.id}`} variant="heading2">
										{scenario.title}
									</AdsTypography>
									<p>{scenario.description}</p>
									<div>
										<Link className="demo-action-link" href={scenario.href}>
											{scenario.action}
										</Link>
									</div>
								</section>
							</li>
						))}
					</ul>
				</nav>
				<section aria-labelledby="cenario-shell" className="ads-layout-stack">
					<AdsTypography as="h2" id="cenario-shell" variant="heading2">
						Shell, navegação e tema
					</AdsTypography>
					<p>
						Esta página já usa o shell administrativo compartilhado com sidebar normal, recolhida e
						mobile, menu da conta e troca de tema. O footer é fornecido pelo layout compartilhado da
						Demo.
					</p>
					<div>
						<Link className="demo-action-link" href="/catalogo-shell">
							Ver variantes isoladas do shell
						</Link>
					</div>
				</section>
			</div>
		</div>
	);
}
