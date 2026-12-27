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
// classe/enum/mesclado valor+tipo.
//
// O checker não expõe o caminho de reexportação: num wildcard
// (`export *`/`export type *`) o símbolo do export nem é alias e suas
// declarações apontam direto para a origem, sem o ExportDeclaration
// intermediário onde mora o `isTypeOnly`. Por isso os caminhos efetivos são
// rastreados na AST a partir do entrypoint: cada caminho registra se algum
// elo é exclusivamente de tipo. Se existir caminho de valor, a natureza é
// valor (caminhos alternativos contam); exports explícitos têm precedência
// sobre wildcards para o mesmo nome, como no TypeScript.
function hasModifier(node, kind) {
	return ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((item) => item.kind === kind);
}

function moduleFileOf(checker, moduleSpecifier) {
	const symbol = checker.getSymbolAtLocation(moduleSpecifier);
	return (symbol?.declarations ?? []).find((item) => ts.isSourceFile(item));
}

// Caminhos de um binding local exportado sem `from`: declaração local,
// import (type-only ou não) ou namespace importado.
function localBindingPaths(checker, sourceFile, localName, state) {
	for (const statement of sourceFile.statements) {
		if (!ts.isImportDeclaration(statement) || !statement.importClause) continue;
		const clause = statement.importClause;
		const bindings = clause.namedBindings;
		if (clause.name?.text === localName) {
			const target = moduleFileOf(checker, statement.moduleSpecifier);
			const paths = target ? exportPaths(checker, target, 'default', state) : [];
			return (paths.length > 0 ? paths : [false]).map((item) => item || clause.isTypeOnly);
		}
		if (bindings && ts.isNamespaceImport(bindings) && bindings.name.text === localName) {
			return [clause.isTypeOnly];
		}
		if (bindings && ts.isNamedImports(bindings)) {
			for (const element of bindings.elements) {
				if (element.name.text !== localName) continue;
				const original = element.propertyName?.text ?? element.name.text;
				const target = moduleFileOf(checker, statement.moduleSpecifier);
				const paths = target ? exportPaths(checker, target, original, state) : [];
				const typeOnly = clause.isTypeOnly || element.isTypeOnly;
				return (paths.length > 0 ? paths : [false]).map((item) => item || typeOnly);
			}
		}
	}
	for (const statement of sourceFile.statements) {
		if (ts.isImportEqualsDeclaration(statement) && statement.name.text === localName) {
			return [false];
		}
		if (statement.name?.text === localName) return [false];
		if (
			ts.isVariableStatement(statement) &&
			statement.declarationList.declarations.some((item) => item.name.getText() === localName)
		) {
			return [false];
		}
	}
	return [];
}

// Todos os caminhos que expõem `name` a partir de um módulo, cada um como
// booleano "exclusivamente de tipo". Export explícito (declaração exportada,
// named reexport, `export * as ns`, export local) sombreia wildcards.
function exportPaths(checker, sourceFile, name, state = { stack: new Set(), cache: new Map() }) {
	const key = `${sourceFile.fileName}#${name}`;
	if (state.cache.has(key)) return state.cache.get(key);
	if (state.stack.has(key)) return [];
	state.stack.add(key);
	const finish = (paths) => {
		state.stack.delete(key);
		state.cache.set(key, paths);
		return paths;
	};
	const explicit = [];
	const stars = [];
	for (const statement of sourceFile.statements) {
		if (ts.isExportAssignment(statement)) {
			if (name === 'default' && ts.isIdentifier(statement.expression)) {
				explicit.push(...localBindingPaths(checker, sourceFile, statement.expression.text, state));
			}
			continue;
		}
		if (ts.isExportDeclaration(statement)) {
			const clause = statement.exportClause;
			if (!clause) {
				stars.push(statement);
				continue;
			}
			if (ts.isNamespaceExport(clause)) {
				if (clause.name.text === name) explicit.push(statement.isTypeOnly);
				continue;
			}
			for (const element of clause.elements) {
				if (element.name.text !== name) continue;
				const original = element.propertyName?.text ?? element.name.text;
				const typeOnly = statement.isTypeOnly || element.isTypeOnly;
				let paths;
				if (statement.moduleSpecifier) {
					const target = moduleFileOf(checker, statement.moduleSpecifier);
					paths = target ? exportPaths(checker, target, original, state) : [];
				} else {
					paths = localBindingPaths(checker, sourceFile, original, state);
				}
				explicit.push(...(paths.length > 0 ? paths : [false]).map((item) => item || typeOnly));
			}
			continue;
		}
		if (!hasModifier(statement, ts.SyntaxKind.ExportKeyword)) continue;
		if (name === 'default' && hasModifier(statement, ts.SyntaxKind.DefaultKeyword)) {
			explicit.push(false);
		} else if (statement.name?.text === name) {
			explicit.push(false);
		} else if (
			ts.isVariableStatement(statement) &&
			statement.declarationList.declarations.some((item) => item.name.getText() === name)
		) {
			explicit.push(false);
		}
	}
	if (explicit.length > 0) return finish(explicit);
	if (name === 'default') return finish([]);
	const paths = [];
	for (const star of stars) {
		const target = star.moduleSpecifier && moduleFileOf(checker, star.moduleSpecifier);
		if (!target) continue;
		paths.push(...exportPaths(checker, target, name, state).map((item) => item || star.isTypeOnly));
	}
	return finish(paths);
}

function exportNature(checker, symbol, entryFile) {
	const paths = entryFile ? exportPaths(checker, entryFile, symbol.name) : [];
	if (paths.length > 0 && paths.every(Boolean)) return 'tipo';
	const flags = aliasedSymbol(checker, symbol).flags;
	const hasValue = Boolean(flags & ts.SymbolFlags.Value);
	const hasType = Boolean(flags & ts.SymbolFlags.Type);
	if (hasValue && hasType) return 'valor+tipo';
	if (hasValue) return 'valor';
	if (hasType) return 'tipo';
	// Namespace exportado: objeto em runtime e escopo de tipos.
	if (flags & ts.SymbolFlags.Namespace) return 'valor+tipo';
	return 'valor';
}

// Serializa TODAS as declarações relevantes do símbolo público, em ordem
// canônica por tipo de declaração (independente da ordem no fonte):
// símbolos mesclados (const+interface, função+namespace, classe+namespace)
// têm várias declarações e escolher só a primeira esconderia as demais.
// Classes e enums entram pela declaração completa — o typeToString do lado
// estático devolve só `typeof Klass`, ocultando membros e construtores.
const declarationRank = (declaration) => {
	if (ts.isVariableDeclaration(declaration)) return 0;
	if (ts.isFunctionDeclaration(declaration)) return 1;
	if (ts.isClassDeclaration(declaration)) return 2;
	if (ts.isEnumDeclaration(declaration)) return 3;
	if (ts.isInterfaceDeclaration(declaration)) return 4;
	if (ts.isTypeAliasDeclaration(declaration)) return 5;
	if (ts.isModuleDeclaration(declaration)) return 6;
	return 7;
};

function describeExport(checker, symbol, entryFile) {
	const aliased = aliasedSymbol(checker, symbol);
	const declarations = [...(aliased.declarations ?? [])]
		.filter((declaration) => declarationRank(declaration) < 7)
		.sort(
			(a, b) =>
				declarationRank(a) - declarationRank(b) ||
				a.getSourceFile().fileName.localeCompare(b.getSourceFile().fileName) ||
				a.pos - b.pos,
		);
	const nature = exportNature(checker, symbol, entryFile);
	const lines = [];
	// Reexport com alias (`export type { Internal as Public }`, classe
	// renomeada etc.): as declarações de origem não carregam o nome público,
	// então registrá-lo explicitamente — renomear o alias é quebra. A linha
	// de const abaixo já usa o nome público, então só é necessária quando há
	// declaração nomeada de origem (interface, classe, função, namespace…).
	const hasNamedDeclaration = declarations.some(
		(declaration) => !ts.isVariableDeclaration(declaration),
	);
	if (aliased.name !== symbol.name && hasNamedDeclaration) {
		lines.push(
			nature === 'tipo'
				? `export type ${symbol.name} = ${aliased.name};`
				: `export { ${aliased.name} as ${symbol.name} };`,
		);
	}
	const functionCount = declarations.filter((item) => ts.isFunctionDeclaration(item)).length;
	for (const declaration of declarations) {
		if (ts.isVariableDeclaration(declaration)) {
			const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
			const typeText = normalizeTypeText(
				checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation),
			);
			lines.push(`export const ${symbol.name}: ${typeText};`);
		} else if (ts.isFunctionDeclaration(declaration) && functionCount === 1) {
			// Função única: assinatura resolvida, como as consts de componente.
			// Overloads entram pela declaração de cada assinatura (abaixo),
			// porque o typeToString os funde e pode esconder mudanças.
			const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
			const typeText = normalizeTypeText(
				checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation),
			);
			lines.push(`export const ${symbol.name}: ${typeText};`);
		} else {
			lines.push(describeDeclaration(checker, declaration));
		}
	}
	if (lines.length === 0) {
		const type = checker.getTypeOfSymbolAtLocation(symbol, aliased.declarations?.[0]);
		const typeText = normalizeTypeText(
			checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation),
		);
		lines.push(`export const ${symbol.name}: ${typeText};`);
	}
	return `${lines.join('\n')} // natureza: ${nature}`;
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
			const lines = exports.map((symbol) => describeExport(checker, symbol, sourceFile));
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
