import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';

const directory = resolve(process.cwd(), 'apps/admin-demo/app/catalogo');
/** Snippets vêm das mesmas funções TSX compiladas e executadas pelo catálogo. */
export function catalogSnippets() {
	const source = readFileSync(resolve(directory, 'catalog-demos.tsx'), 'utf8');
	const file = ts.createSourceFile(
		'catalog-demos.tsx',
		source,
		ts.ScriptTarget.Latest,
		true,
		ts.ScriptKind.TSX,
	);
	const imports = file.statements.filter(ts.isImportDeclaration);
	const functions = file.statements.filter(ts.isFunctionDeclaration);
	const demos = functions.filter((node) => node.name.text.endsWith('Demo'));
	// Helpers locais (ex.: controles que chamam hook dentro de um provider da demo) entram no
	// snippet da demo que os referencia, para o código exibido continuar autocontido.
	const helpers = functions.filter((node) => !node.name.text.endsWith('Demo'));
	return Object.fromEntries(
		demos.map((node) => {
			const included = [];
			let body = node.getText(file);
			for (let pending = true; pending;) {
				pending = false;
				for (const helper of helpers) {
					if (included.includes(helper)) continue;
					if (new RegExp(`\\b${helper.name.text}\\b`).test(body)) {
						included.push(helper);
						body = `${helper.getText(file)}\n\n${body}`;
						pending = true;
					}
				}
			}
			const required = imports.flatMap((declaration) => {
				const defaultName = declaration.importClause?.name?.text;
				const defaultImport =
					defaultName && new RegExp(`\\b${defaultName}\\b`).test(body) ? defaultName : '';
				const bindings = declaration.importClause?.namedBindings;
				const names =
					bindings && ts.isNamedImports(bindings)
						? bindings.elements
								.filter((element) => new RegExp(`\\b${element.name.text}\\b`).test(body))
								.map((element) => element.getText(file))
						: [];
				const clause = [defaultImport, names.length ? `{ ${names.join(', ')} }` : '']
					.filter(Boolean)
					.join(', ');
				return clause
					? [`import ${clause} from ${declaration.moduleSpecifier.getText(file)};`]
					: [];
			});
			return [
				node.name.text.replace(/Demo$/, ''),
				["'use client';", ...required, '', body].join('\n'),
			];
		}),
	);
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('/scripts/catalog-snippets.mjs')) {
	writeFileSync(
		resolve(directory, 'catalog-snippets.json'),
		JSON.stringify(catalogSnippets(), null, '\t') + '\n',
	);
}
