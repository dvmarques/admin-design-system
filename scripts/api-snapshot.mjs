// Snapshot da API pública dos pacotes publicados.
//
// Gera um relatório determinístico (docs/api-snapshot.md) com os exports e
// assinaturas de cada entrypoint declarado em `exports` dos pacotes, a partir
// dos `.d.ts` do build. Inclui também as declarações internas alcançáveis a
// partir dos exports (interfaces/tipos não exportados que compõem a
// superfície pública, ex.: uma base estendida por props exportadas), porque
// mudá-las pode quebrar consumidores sem alterar nenhum export nominal.
//
// Sem `--write`, apenas verifica: regenera em memória e falha se divergir do
// snapshot versionado. Com `--write`, atualiza o arquivo (mudança intencional
// de API deve vir acompanhada do diff do snapshot na PR).
// `--root <dir>`, `--snapshot <path>` e `--no-lib` existem para os testes
// com fixtures (sem lib padrão, cada programa custa ~1s a menos);
// os padrões são a raiz do repositório e docs/api-snapshot.md.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const defaultRoot = path.resolve(import.meta.dirname, '..');
const defaultPackages = ['tokens', 'components', 'highlighted-code', 'admin'];

// Normalização por tokens: colapsa o whitespace de formatação sem tocar no
// conteúdo de literais de string/template ("a  b" continua diferente de
// "a b"). Comentários têm o whitespace interno colapsado (rewrap de JSDoc não
// é mudança de API); todo o resto é o texto exato do token.
export function normalizeTypeText(text) {
	const scanner = ts.createScanner(
		ts.ScriptTarget.ES2022,
		false,
		ts.LanguageVariant.Standard,
		text,
	);
	const tokens = [];
	// Pilha de interpolações de template: ao fechar `${...}`, o scanner
	// precisa reescanear o trecho seguinte como texto literal
	// (reScanTemplateToken), senão ele é tokenizado como código e o
	// whitespace interno do literal é normalizado ("a  b" viraria "a b").
	const templateDepths = [];
	for (;;) {
		let kind = scanner.scan();
		if (kind === ts.SyntaxKind.EndOfFileToken) break;
		if (
			kind === ts.SyntaxKind.CloseBraceToken &&
			templateDepths.length > 0 &&
			templateDepths[templateDepths.length - 1] === 0
		) {
			kind = scanner.reScanTemplateToken();
			if (kind === ts.SyntaxKind.TemplateTail) templateDepths.pop();
		} else if (kind === ts.SyntaxKind.TemplateHead) {
			templateDepths.push(0);
		} else if (kind === ts.SyntaxKind.TemplateMiddle) {
			// Continua na mesma interpolação; profundidade já é 0.
		} else if (templateDepths.length > 0 && kind === ts.SyntaxKind.OpenBraceToken) {
			templateDepths[templateDepths.length - 1] += 1;
		} else if (templateDepths.length > 0 && kind === ts.SyntaxKind.CloseBraceToken) {
			templateDepths[templateDepths.length - 1] -= 1;
		}
		const tokenText = scanner.getTokenText();
		if (!tokenText.trim()) continue;
		const isComment =
			kind === ts.SyntaxKind.SingleLineCommentTrivia ||
			kind === ts.SyntaxKind.MultiLineCommentTrivia;
		tokens.push({ kind, text: isComment ? tokenText.replace(/\s+/g, ' ') : tokenText });
	}
	let result = '';
	for (const [index, token] of tokens.entries()) {
		if (index === 0) {
			result = token.text;
			continue;
		}
		const previous = tokens[index - 1];
		result += (needsSpace(previous, token) ? ' ' : '') + token.text;
	}
	return result.trim();
}

const noSpaceBefore = new Set([';', ',', ')', ']', '>', '.', '?.', '?', ':']);
const noSpaceAfter = new Set(['(', '[', '<', '.', '?.', '@', '#', '...', '!']);

function needsSpace(previous, token) {
	if (token.text === '}' && previous.text === '{') return false;
	if (previous.text.endsWith('${')) return false;
	if (token.kind === ts.SyntaxKind.TemplateMiddle || token.kind === ts.SyntaxKind.TemplateTail) {
		return false;
	}
	if (noSpaceBefore.has(token.text)) return false;
	if (noSpaceAfter.has(previous.text)) return false;
	// Chamada/índice/genérico colados ao nome: `fn(`, `string[]`, `Omit<`.
	if (token.text === '(' || token.text === '[' || token.text === '<') {
		return !/[\w$]$/.test(previous.text) && previous.text !== '>' && previous.text !== ']';
	}
	return true;
}

function aliasedSymbol(checker, symbol) {
	return symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

function describeDeclaration(checker, declaration) {
	const isTypeOnly =
		ts.isInterfaceDeclaration(declaration) || ts.isTypeAliasDeclaration(declaration);
	let text = normalizeTypeText(declaration.getText());
	if (isTypeOnly && ts.isTypeAliasDeclaration(declaration)) {
		const resolved = checker.typeToString(
			checker.getTypeAtLocation(declaration),
			undefined,
			ts.TypeFormatFlags.NoTruncation,
		);
		if (resolved && resolved !== 'any' && !text.includes(normalizeTypeText(resolved))) {
			text += ` // = ${normalizeTypeText(resolved)}`;
		}
	}
	return text;
}

// Natureza pública do export: valor, tipo ou ambos. A assinatura sozinha
// não distingue `export { Widget }` de `export type { Widget }` (o segundo
// elimina a disponibilidade em runtime), nem um símbolo só-valor de um
// classe/enum/mesclado valor+tipo. A cadeia de aliases é percorrida elo a
// elo: se qualquer elo for exclusivamente de tipo (`export type { ... }`,
// `export { type X }`, `import type` + reexport, inclusive num reexport
// intermediário), o export final é só tipo, mesmo que o símbolo de origem
// tenha significado de valor.
function exportNature(checker, symbol) {
	let typeOnly = false;
	let current = symbol;
	const seen = new Set();
	while (current && !seen.has(current)) {
		seen.add(current);
		for (const declaration of current.declarations ?? []) {
			if (
				declaration.isTypeOnly ||
				declaration.parent?.isTypeOnly ||
				declaration.parent?.parent?.isTypeOnly
			) {
				typeOnly = true;
			}
		}
		if (!(current.flags & ts.SymbolFlags.Alias)) break;
		current = checker.getImmediateAliasedSymbol(current);
	}
	if (typeOnly) return 'tipo';
	const flags = current?.flags ?? 0;
	const hasValue = Boolean(flags & ts.SymbolFlags.Value);
	const hasType = Boolean(flags & ts.SymbolFlags.Type);
	if (hasValue && hasType) return 'valor+tipo';
	if (hasValue) return 'valor';
	if (hasType) return 'tipo';
	// Namespace exportado: objeto em runtime e escopo de tipos.
	if (flags & ts.SymbolFlags.Namespace) return 'valor+tipo';
	return 'valor';
}

function describeExport(checker, symbol) {
	const aliased = aliasedSymbol(checker, symbol);
	const declarations = aliased.declarations ?? [];
	const declaration = declarations[0];
	const nature = ` // natureza: ${exportNature(checker, symbol)}`;
	if (
		declaration &&
		(ts.isInterfaceDeclaration(declaration) || ts.isTypeAliasDeclaration(declaration))
	) {
		const described = declarations.map((item) => describeDeclaration(checker, item)).join('\n');
		// Reexport com alias (`export type { Internal as Public }`): a
		// declaração de origem não carrega o nome público, então registrá-lo
		// explicitamente — renomear o alias é quebra para consumidores.
		if (aliased.name !== symbol.name) {
			return `export type ${symbol.name} = ${aliased.name};\n${described}${nature}`;
		}
		return `${described}${nature}`;
	}
	const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
	const typeText = normalizeTypeText(
		checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation),
	);
	return `export const ${symbol.name}: ${typeText};${nature}`;
}

// Declarações que podem compor a superfície pública quando referenciadas.
function isSurfaceDeclaration(declaration) {
	return (
		ts.isInterfaceDeclaration(declaration) ||
		ts.isTypeAliasDeclaration(declaration) ||
		ts.isClassDeclaration(declaration) ||
		ts.isEnumDeclaration(declaration) ||
		ts.isVariableDeclaration(declaration) ||
		ts.isFunctionDeclaration(declaration)
	);
}

function declarationStatement(declaration) {
	// Variáveis/funções vivem dentro da declaração de lista/statement.
	return ts.isVariableDeclaration(declaration) ? declaration.parent.parent : declaration;
}

// Nomes referenciados por uma declaração, sem reduzir nomes qualificados ao
// identificador inicial: em `Models.InternalProps` (ou `Models.Sub.Deep`),
// quem compõe a superfície é o membro final, não o namespace/módulo.
// `getSymbolAtLocation` sobre o nome completo resolve esse membro em
// referências de tipo, heritage, `typeof` e import types qualificados.
function referencedNames(node) {
	const names = [];
	const visit = (current) => {
		if (ts.isTypeReferenceNode(current)) {
			names.push(current.typeName);
		} else if (ts.isExpressionWithTypeArguments(current)) {
			names.push(current.expression);
		} else if (ts.isTypeQueryNode(current)) {
			names.push(current.exprName);
		} else if (ts.isImportTypeNode(current) && current.qualifier) {
			names.push(current.qualifier);
		}
		ts.forEachChild(current, visit);
	};
	visit(node);
	return names;
}

// Coleta transitivamente as declarações internas (dentro de packages/*/dist)
// alcançáveis a partir dos exports, com deduplicação e proteção contra
// ciclos. Tipos externos (react, lib) e os já exportados ficam de fora: os
// primeiros são contrato do peer, os segundos já estão na seção.
function collectInternalDeclarations(checker, rootDir, exportSymbols) {
	const exported = new Set(exportSymbols.map((symbol) => aliasedSymbol(checker, symbol)));
	const packagesDir = path.join(rootDir, 'packages');
	const found = new Map();
	const queue = [];
	const enqueueFrom = (node) => {
		for (const name of referencedNames(node)) {
			const symbol = checker.getSymbolAtLocation(name);
			if (symbol) queue.push(symbol);
		}
	};
	for (const symbol of exportSymbols) {
		for (const declaration of aliasedSymbol(checker, symbol).declarations ?? []) {
			enqueueFrom(declarationStatement(declaration));
		}
	}
	// Deduplicação por símbolo, registrando TODAS as declarações associadas:
	// interfaces mescladas e overloads têm várias declarações sob o mesmo
	// arquivo#nome, e descartar as complementares esconderia mudanças nelas
	// (e nas dependências só alcançáveis por elas).
	const seenDeclarations = new Set();
	while (queue.length > 0) {
		const symbol = aliasedSymbol(checker, queue.shift());
		if (exported.has(symbol)) continue;
		for (const declaration of symbol.declarations ?? []) {
			if (!isSurfaceDeclaration(declaration) || seenDeclarations.has(declaration)) continue;
			const fileName = declaration.getSourceFile().fileName;
			if (!fileName.startsWith(packagesDir + path.sep)) continue;
			seenDeclarations.add(declaration);
			const name = declaration.name?.getText() ?? symbol.name;
			const id = `${path.relative(rootDir, fileName).split(path.sep).join('/')}#${name}`;
			if (!found.has(id)) found.set(id, { id, declarations: [] });
			found.get(id).declarations.push(declaration);
			enqueueFrom(declarationStatement(declaration));
		}
	}
	for (const entry of found.values()) {
		entry.declarations.sort(
			(a, b) =>
				a.getSourceFile().fileName.localeCompare(b.getSourceFile().fileName) || a.pos - b.pos,
		);
	}
	return [...found.values()].sort((a, b) => a.id.localeCompare(b.id));
}

async function entrypointsOf(rootDir, packageDir) {
	const manifest = JSON.parse(
		await readFile(path.join(rootDir, 'packages', packageDir, 'package.json'), 'utf8'),
	);
	const entries = [];
	for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
		if (target && typeof target === 'object' && target.types) {
			entries.push({
				name: subpath === '.' ? manifest.name : `${manifest.name}${subpath.slice(1)}`,
				typesPath: path.join(rootDir, 'packages', packageDir, target.types),
			});
		}
	}
	return entries;
}

export async function generateApiSnapshot({
	rootDir = defaultRoot,
	packages = defaultPackages,
	noLib = false,
} = {}) {
	const sections = [];
	// Um programa por entrypoint (programa único muda a ordem de uniões
	// resolvidas no snapshot), mas reutilizando o anterior via `oldProgram`:
	// as libs do TypeScript são reaproveitadas em vez de reparseadas a cada
	// seção. `noLib` só para fixtures de teste: no gate real a lib compõe
	// assinaturas resolvidas (ex.: arrays, DOM) e removê-la degrada a saída.
	let previousProgram;
	for (const packageDir of packages) {
		for (const entry of await entrypointsOf(rootDir, packageDir)) {
			const program = ts.createProgram(
				[entry.typesPath],
				{
					module: ts.ModuleKind.NodeNext,
					moduleResolution: ts.ModuleResolutionKind.NodeNext,
					target: ts.ScriptTarget.ES2022,
					skipLibCheck: true,
					types: [],
					noLib,
				},
				undefined,
				previousProgram,
			);
			previousProgram = program;
			const checker = program.getTypeChecker();
			const sourceFile = program.getSourceFile(entry.typesPath);
			if (!sourceFile) {
				throw new Error(`Não foi possível ler ${entry.typesPath}. Rode npm run build antes.`);
			}
			const exports = checker
				.getExportsOfModule(checker.getSymbolAtLocation(sourceFile))
				.sort((a, b) => a.name.localeCompare(b.name));
			const lines = exports.map((symbol) => describeExport(checker, symbol));
			const internal = collectInternalDeclarations(checker, rootDir, exports);
			if (internal.length > 0) {
				lines.push(
					'',
					'// Tipos internos alcançáveis a partir dos exports acima.',
					...internal.map(
						({ id, declarations }) =>
							`// ${id}\n${declarations
								.map((declaration) =>
									describeDeclaration(checker, declarationStatement(declaration)),
								)
								.join('\n')}`,
					),
				);
			}
			sections.push(`## ${entry.name}\n\n\`\`\`ts\n${lines.join('\n')}\n\`\`\``);
		}
	}
	return [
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
}

export async function verifyApiSnapshot({
	rootDir = defaultRoot,
	snapshotPath,
	packages,
	noLib,
} = {}) {
	const content = await generateApiSnapshot({ rootDir, packages, noLib });
	let current = '';
	try {
		current = await readFile(snapshotPath, 'utf8');
	} catch {
		// Snapshot ausente: tratado como divergência.
	}
	return { ok: current === content, content };
}

async function main(argv) {
	const option = (name) => {
		const index = argv.indexOf(name);
		return index >= 0 ? argv[index + 1] : undefined;
	};
	const rootDir = option('--root') ? path.resolve(option('--root')) : defaultRoot;
	const snapshotPath = option('--snapshot')
		? path.resolve(option('--snapshot'))
		: path.join(rootDir, 'docs', 'api-snapshot.md');
	const noLib = argv.includes('--no-lib');
	if (argv.includes('--write')) {
		const content = await generateApiSnapshot({ rootDir, noLib });
		await writeFile(snapshotPath, content);
		console.log(`Snapshot atualizado: ${path.relative(rootDir, snapshotPath)}`);
		return;
	}
	const { ok } = await verifyApiSnapshot({ rootDir, snapshotPath, noLib });
	if (!ok) {
		console.error(
			'API pública divergiu de docs/api-snapshot.md.\n' +
				'Se a mudança foi intencional, rode: npm run build && npm run update:api\n' +
				'e inclua o diff do snapshot na PR para revisão.',
		);
		process.exit(1);
	}
	console.log('API pública confere com docs/api-snapshot.md');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	await main(process.argv.slice(2));
}
