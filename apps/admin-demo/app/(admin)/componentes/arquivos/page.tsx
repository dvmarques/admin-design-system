'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
	AdsButton,
	AdsDialog,
	AdsFileUpload,
	AdsSurface,
	AdsTypography,
} from '@dvmarques/admin-ds-components';

export default function FileImportPage() {
	const [open, setOpen] = useState(false);
	const [files, setFiles] = useState<File[]>([]);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState('');

	const close = () => {
		if (busy) return;
		setOpen(false);
		setFiles([]);
	};

	const simulate = () => {
		if (busy || files.length === 0) return;
		const name = files.map((file) => file.name).join(', ');
		setBusy(true);
		window.setTimeout(() => {
			setBusy(false);
			setOpen(false);
			setFiles([]);
			setNotice('Importação simulada de ' + name + ' concluída. Nenhum arquivo foi enviado.');
		}, 350);
	};

	return (
		<div className="demo-page">
			<div className="demo-shell ads-layout-page">
				<AdsTypography as="h1" variant="heading1">
					Importação de arquivos
				</AdsTypography>
				<p>Exemplo fictício de importação CSV/JSON/XML, sem rede ou backend.</p>
				<Link className="demo-action-link" href="/componentes">
					Voltar ao catálogo
				</Link>
				<AdsSurface className="demo-panel" variant="raised">
					<AdsButton
						onClick={() => {
							setNotice('');
							setOpen(true);
						}}
					>
						Abrir importação
					</AdsButton>
					{notice ? (
						<p className="demo-panel__copy" role="status">
							{notice}
						</p>
					) : null}
				</AdsSurface>
				<AdsDialog
					closeOnBackdrop={!busy}
					closeOnEscape={!busy}
					description="Selecione até três arquivos de dados fictícios para simular a importação."
					onOpenChange={(next) => {
						if (!next) close();
					}}
					open={open}
					showCloseButton={!busy}
					title="Importar arquivo de dados"
				>
					<div className="demo-file-upload-form">
						<AdsFileUpload
							accept=".csv,.json,.xml,application/json,text/csv,application/xml,text/xml"
							files={files}
							isLoading={busy}
							label="Arquivo de dados"
							maxFiles={3}
							maxSizeBytes={2_000_000}
							multiple
							onFilesChange={setFiles}
							shouldAcceptSelection={({ rejections }) => rejections.length === 0}
						/>
						<div className="demo-actions demo-file-upload-actions">
							<AdsButton disabled={busy} onClick={close} variant="secondary">
								Cancelar
							</AdsButton>
							<AdsButton disabled={files.length === 0} isLoading={busy} onClick={simulate}>
								Simular importação
							</AdsButton>
						</div>
					</div>
				</AdsDialog>
			</div>
		</div>
	);
}
