// Snapshot da API pública dos pacotes publicados.
//
// Gera um relatório determinístico (docs/api-snapshot.md) com os exports e
// assinaturas de cada entrypoint declarado em `exports` dos pacotes, a partir
// dos `.d.ts` do build. Sem `--write`, apenas verifica: regenera em memória e
// falha se divergir do snapshot versionado. Com `--write`, atualiza o arquivo
// (mudança intencional de API deve vir acompanhada do diff do snapshot na PR).
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(import.meta.dirname, '..');
const snapshotPath = path.join(root, 'docs', 'api-snapshot.md');
const write = process.argv.includes('--write');

const packages = ['tokens', 'components', 'highlighted-code', 'admin'];

function normalize(text) {
	return text.replace(/\s+/g, ' ').trim();
}

function describeExport(checker, symbol) {
	const aliased = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
	const declarations = aliased.declarations ?? [];
	const declaration = declarations[0];
	const isTypeOnly =
		declaration &&
		(ts.isInterfaceDeclaration(declaration) || ts.isTypeAliasDeclaration(declaration));
	if (isTypeOnly) {
		let text = normalize(declaration.getText());
		if (ts.isTypeAliasDeclaration(declaration)) {
			const resolved = checker.typeToString(
				checker.getTypeAtLocation(declaration),
				undefined,
				ts.TypeFormatFlags.NoTruncation,
			);
			if (resolved && resolved !== 'any' && !text.includes(resolved)) {
				text += ` // = ${normalize(resolved)}`;
			}
		}
		return text;
	}
	const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
	const typeText = normalize(
		checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation),
	);
	return `export const ${symbol.name}: ${typeText};`;
}

async function entrypointsOf(packageDir) {
	const manifest = JSON.parse(
		await readFile(path.join(root, 'packages', packageDir, 'package.json'), 'utf8'),
	);
	const entries = [];
	for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
		if (target && typeof target === 'object' && target.types) {
			entries.push({
				name: subpath === '.' ? manifest.name : `${manifest.name}${subpath.slice(1)}`,
				typesPath: path.join(root, 'packages', packageDir, target.types),
			});
		}
	}
	return entries;
}

const sections = [];
for (const packageDir of packages) {
	for (const entry of await entrypointsOf(packageDir)) {
		const program = ts.createProgram([entry.typesPath], {
			module: ts.ModuleKind.NodeNext,
			moduleResolution: ts.ModuleResolutionKind.NodeNext,
			target: ts.ScriptTarget.ES2022,
			skipLibCheck: true,
		});
		const checker = program.getTypeChecker();
		const sourceFile = program.getSourceFile(entry.typesPath);
		if (!sourceFile) {
			throw new Error(`Não foi possível ler ${entry.typesPath}. Rode npm run build antes.`);
		}
		const exports = checker
			.getExportsOfModule(checker.getSymbolAtLocation(sourceFile))
			.sort((a, b) => a.name.localeCompare(b.name));
		const lines = exports.map((symbol) => describeExport(checker, symbol));
		sections.push(`## ${entry.name}\n\n\`\`\`ts\n${lines.join('\n')}\n\`\`\``);
	}
}

const content = [
	'# Snapshot da API pública',
	'',
	'Gerado por `scripts/api-snapshot.mjs` a partir dos `.d.ts` do build.',
	'Não edite manualmente: para atualizar após uma mudança intencional de API,',
	'rode `npm run build && npm run update:api` e revise o diff deste arquivo na PR.',
	'`npm run check:api` falha se a API atual divergir deste snapshot.',
	'',
	sections.join('\n\n'),
	'',
].join('\n');

if (write) {
	await writeFile(snapshotPath, content);
	console.log(`Snapshot atualizado: ${path.relative(root, snapshotPath)}`);
} else {
	let current = '';
	try {
		current = await readFile(snapshotPath, 'utf8');
	} catch {
		// Snapshot ausente: tratado como divergência abaixo.
	}
	if (current !== content) {
		console.error(
			'API pública divergiu de docs/api-snapshot.md.\n' +
				'Se a mudança foi intencional, rode: npm run build && npm run update:api\n' +
				'e inclua o diff do snapshot na PR para revisão.',
		);
		process.exit(1);
	}
	console.log('API pública confere com docs/api-snapshot.md');
}
