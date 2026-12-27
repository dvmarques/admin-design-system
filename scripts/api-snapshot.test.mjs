import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';
import { generateApiSnapshot, normalizeTypeText, verifyApiSnapshot } from './api-snapshot.mjs';

const execFileAsync = promisify(execFile);
const scriptPath = path.join(import.meta.dirname, 'api-snapshot.mjs');

// Fixture isolada: um pacote `fixture` com entrypoint principal e secundário,
// tipos internos alcançáveis (base não exportada, dependência transitiva,
// ciclo) e reexports.
async function makeFixture(t, files) {
	const rootDir = await mkdtemp(path.join(tmpdir(), 'ads-api-snapshot-'));
	t.after(() => rm(rootDir, { recursive: true, force: true }));
	const write = async (relative, content) => {
		const target = path.join(rootDir, relative);
		await mkdir(path.dirname(target), { recursive: true });
		await writeFile(target, content);
	};
	await write(
		'packages/fixture/package.json',
		JSON.stringify({
			name: '@fixture/pkg',
			exports: {
				'.': { types: './dist/index.d.ts', import: './dist/index.js' },
				'./extra': { types: './dist/extra.d.ts', import: './dist/extra.js' },
			},
		}),
	);
	for (const [relative, content] of Object.entries(files)) {
		await write(`packages/fixture/dist/${relative}`, content);
	}
	return { rootDir, write };
}

const baseFiles = {
	'index.d.ts': `
		export { Widget, type WidgetProps, type WidgetSize } from './widget.js';
		export { helper } from './helper.js';
	`,
	'widget.d.ts': `
		import type { SharedTone } from './shared.js';
		interface WidgetBaseProps {
			tone?: SharedTone;
			unmountOnCollapse?: boolean;
		}
		export interface WidgetProps extends WidgetBaseProps {
			label: string;
			size?: WidgetSize;
		}
		export type WidgetSize = 'sm' | 'lg';
		export declare const Widget: (props: WidgetProps) => unknown;
	`,
	'shared.d.ts': `
		export type SharedTone = 'a  b' | 'c b';
	`,
	'helper.d.ts': `
		export declare const helper: (value: number) => string;
	`,
	'extra.d.ts': `
		export interface ExtraProps {
			enabled?: boolean;
		}
		export declare const Extra: (props: ExtraProps) => unknown;
	`,
};

// Fixtures não usam tipos da lib padrão: noLib evita reparseá-la a cada
// programa (custo dominante da suíte). O gate real mantém a lib.
const generate = (rootDir) => generateApiSnapshot({ rootDir, packages: ['fixture'], noLib: true });

test('snapshot inclui exports, reexports e entrypoints secundários', async (t) => {
	const { rootDir } = await makeFixture(t, baseFiles);
	const snapshot = await generate(rootDir);
	assert.match(snapshot, /## @fixture\/pkg\n/);
	assert.match(snapshot, /## @fixture\/pkg\/extra\n/);
	assert.match(snapshot, /export const Widget:/);
	assert.match(snapshot, /export const helper: \(value: number\) => string;/);
	assert.match(snapshot, /export interface ExtraProps/);
});

test('tipos internos alcançáveis entram transitivamente, sem duplicar exportados', async (t) => {
	const { rootDir } = await makeFixture(t, baseFiles);
	const snapshot = await generate(rootDir);
	assert.match(snapshot, /\/\/ packages\/fixture\/dist\/widget\.d\.ts#WidgetBaseProps/);
	assert.match(
		snapshot,
		/interface WidgetBaseProps \{ tone\?: SharedTone; unmountOnCollapse\?: boolean; \}/,
	);
	// SharedTone só é alcançável pela base interna (transitivo) e não é exportado.
	assert.match(snapshot, /\/\/ packages\/fixture\/dist\/shared\.d\.ts#SharedTone/);
	assert.ok(snapshot.includes("export type SharedTone = 'a  b' | 'c b';"));
	// WidgetSize já é exportado: não reaparece como interno.
	assert.doesNotMatch(snapshot, /#WidgetSize/);
});

test('mudança só na base interna altera o snapshot e falha a verificação', async (t) => {
	const { rootDir, write } = await makeFixture(t, baseFiles);
	const snapshotPath = path.join(rootDir, 'docs', 'api-snapshot.md');
	await mkdir(path.dirname(snapshotPath), { recursive: true });
	await writeFile(snapshotPath, await generate(rootDir));
	assert.equal(
		(await verifyApiSnapshot({ rootDir, snapshotPath, packages: ['fixture'], noLib: true })).ok,
		true,
	);

	await write(
		'packages/fixture/dist/widget.d.ts',
		baseFiles['widget.d.ts'].replace('unmountOnCollapse?: boolean', 'unmountOnCollapse: boolean'),
	);
	const result = await verifyApiSnapshot({
		rootDir,
		snapshotPath,
		packages: ['fixture'],
		noLib: true,
	});
	assert.equal(result.ok, false);
	assert.match(result.content, /unmountOnCollapse: boolean;/);
});

test('adição, remoção e renomeação de exports alteram o snapshot', async (t) => {
	const { rootDir, write } = await makeFixture(t, baseFiles);
	const before = await generate(rootDir);

	await write(
		'packages/fixture/dist/index.d.ts',
		`${baseFiles['index.d.ts']}\nexport declare const added: number;\n`,
	);
	const added = await generate(rootDir);
	assert.notEqual(added, before);
	assert.match(added, /export const added: number;/);

	await write(
		'packages/fixture/dist/index.d.ts',
		baseFiles['index.d.ts'].replace('helper', 'renamedHelper'),
	);
	await write(
		'packages/fixture/dist/helper.d.ts',
		'export declare const renamedHelper: (value: number) => string;\n',
	);
	const renamed = await generate(rootDir);
	assert.notEqual(renamed, before);
	assert.match(renamed, /export const renamedHelper:/);
	assert.doesNotMatch(renamed, /export const helper:/);

	await write(
		'packages/fixture/dist/index.d.ts',
		"export { Widget, type WidgetProps, type WidgetSize } from './widget.js';\n",
	);
	const removed = await generate(rootDir);
	assert.notEqual(removed, before);
	assert.doesNotMatch(removed, /export const helper:/);
});

test('mudança de assinatura e de obrigatoriedade altera o snapshot', async (t) => {
	const { rootDir, write } = await makeFixture(t, baseFiles);
	const before = await generate(rootDir);

	await write(
		'packages/fixture/dist/helper.d.ts',
		'export declare const helper: (value: string) => string;\n',
	);
	assert.notEqual(await generate(rootDir), before);

	await write('packages/fixture/dist/helper.d.ts', baseFiles['helper.d.ts']);
	await write(
		'packages/fixture/dist/widget.d.ts',
		baseFiles['widget.d.ts'].replace('label: string;', 'label?: string;'),
	);
	const optional = await generate(rootDir);
	assert.notEqual(optional, before);
	assert.match(optional, /label\?: string;/);
});

test('literais preservam whitespace interno; formatação não gera ruído', async (t) => {
	assert.equal(normalizeTypeText("type X = 'a  b' | 'a b';"), "type X = 'a  b' | 'a b';");
	assert.notEqual(normalizeTypeText("type X = 'a  b';"), normalizeTypeText("type X = 'a b';"));
	assert.equal(
		normalizeTypeText('interface  Y {\n\ta?:   string;\n}'),
		normalizeTypeText('interface Y { a?: string; }'),
	);

	const { rootDir, write } = await makeFixture(t, baseFiles);
	const before = await generate(rootDir);
	await write('packages/fixture/dist/shared.d.ts', "export type SharedTone = 'a b' | 'c b';\n");
	assert.notEqual(await generate(rootDir), before);

	// Reformatar a declaração sem mudar tokens mantém o snapshot idêntico.
	await write('packages/fixture/dist/shared.d.ts', baseFiles['shared.d.ts']);
	await write(
		'packages/fixture/dist/widget.d.ts',
		baseFiles['widget.d.ts'].replace(/\n\t+/g, '\n    '),
	);
	assert.equal(await generate(rootDir), before);
});

test('ciclo entre tipos internos não trava nem duplica', async (t) => {
	const { rootDir } = await makeFixture(t, {
		...baseFiles,
		'widget.d.ts': `
			interface NodeA { next?: NodeB; }
			interface NodeB { previous?: NodeA; }
			export interface WidgetProps { root?: NodeA; }
			export type WidgetSize = 'sm';
			export declare const Widget: (props: WidgetProps) => unknown;
		`,
	});
	const snapshot = await generate(rootDir);
	assert.equal(snapshot.match(/#NodeA/g).length, 1);
	assert.equal(snapshot.match(/#NodeB/g).length, 1);
});

test('geração é determinística', async (t) => {
	const { rootDir } = await makeFixture(t, baseFiles);
	assert.equal(await generate(rootDir), await generate(rootDir));
});

test('CLI: --write grava, divergência sai com código não zero, estável sai zero', async (t) => {
	const { rootDir, write } = await makeFixture(t, {
		...baseFiles,
		// A CLI usa a lista padrão de pacotes; a fixture ocupa o lugar de tokens
		// via --root, então os demais pacotes precisam existir vazios de exports.
	});
	// Pacotes padrão restantes, sem entrypoints com tipos.
	for (const name of ['components', 'highlighted-code', 'admin']) {
		await write(`packages/${name}/package.json`, JSON.stringify({ name, exports: {} }));
	}
	await write(
		'packages/tokens/package.json',
		JSON.stringify({
			name: '@fixture/pkg',
			exports: {
				'.': { types: './dist/index.d.ts', import: './dist/index.js' },
				'./extra': { types: './dist/extra.d.ts', import: './dist/extra.js' },
			},
		}),
	);
	for (const [relative, content] of Object.entries(baseFiles)) {
		await write(`packages/tokens/dist/${relative}`, content);
	}
	const snapshotPath = path.join(rootDir, 'docs', 'api-snapshot.md');
	await mkdir(path.dirname(snapshotPath), { recursive: true });
	const args = ['--root', rootDir, '--snapshot', snapshotPath, '--no-lib'];

	await execFileAsync(process.execPath, [scriptPath, ...args, '--write']);
	await execFileAsync(process.execPath, [scriptPath, ...args]);

	await write(
		'packages/tokens/dist/widget.d.ts',
		baseFiles['widget.d.ts'].replace('unmountOnCollapse?: boolean', 'unmountOnCollapse: boolean'),
	);
	await assert.rejects(execFileAsync(process.execPath, [scriptPath, ...args]), (error) => {
		assert.equal(error.code, 1);
		assert.match(error.stderr, /API pública divergiu/);
		return true;
	});
});

test('renomear alias reexportado altera o snapshot (interface e type alias)', async (t) => {
	const files = {
		'index.d.ts': `
			export type { InternalProps as PublicProps, InternalSize as PublicSize } from './internal.js';
		`,
		'internal.d.ts': `
			export interface InternalProps { label: string; }
			export type InternalSize = 'sm' | 'lg';
		`,
		'extra.d.ts': baseFiles['extra.d.ts'],
	};
	const { rootDir, write } = await makeFixture(t, files);
	const before = await generate(rootDir);
	assert.match(before, /export type PublicProps = InternalProps;/);
	assert.match(before, /export type PublicSize = InternalSize;/);

	await write(
		'packages/fixture/dist/index.d.ts',
		files['index.d.ts'].replace('as PublicProps', 'as RenamedProps'),
	);
	const renamedInterface = await generate(rootDir);
	assert.notEqual(renamedInterface, before);
	assert.match(renamedInterface, /export type RenamedProps = InternalProps;/);

	await write(
		'packages/fixture/dist/index.d.ts',
		files['index.d.ts'].replace('as PublicSize', 'as RenamedSize'),
	);
	const renamedAlias = await generate(rootDir);
	assert.notEqual(renamedAlias, before);
	assert.match(renamedAlias, /export type RenamedSize = InternalSize;/);
});

test('declarações mescladas e overloads internos entram por completo', async (t) => {
	const widget = `
		interface Merged { first?: string; }
		interface Merged { second?: OnlyInSecond; }
		type OnlyInSecond = 'x' | 'y';
		declare function internalFn(value: string): string;
		declare function internalFn(value: number): number;
		export interface WidgetProps extends Merged { label: string; }
		export type WidgetSize = 'sm';
		export declare const Widget: (props: WidgetProps) => unknown;
		export declare const api: typeof internalFn;
	`;
	const { rootDir, write } = await makeFixture(t, {
		...baseFiles,
		'widget.d.ts': widget,
		'index.d.ts': `${baseFiles['index.d.ts']}\nexport { api } from './widget.js';\n`,
	});
	const before = await generate(rootDir);
	// As duas declarações mescladas e a dependência só da segunda.
	assert.match(before, /interface Merged \{ first\?: string; \}/);
	assert.match(before, /interface Merged \{ second\?: OnlyInSecond; \}/);
	assert.match(before, /#OnlyInSecond/);
	// Os dois overloads internos.
	assert.match(before, /declare function internalFn\(value: string\): string;/);
	assert.match(before, /declare function internalFn\(value: number\): number;/);

	// Alterar só a segunda declaração mesclada muda o snapshot.
	await write(
		'packages/fixture/dist/widget.d.ts',
		widget.replace('second?: OnlyInSecond', 'second: OnlyInSecond'),
	);
	assert.notEqual(await generate(rootDir), before);

	// Alterar só o segundo overload também.
	await write(
		'packages/fixture/dist/widget.d.ts',
		widget.replace(
			'declare function internalFn(value: number): number;',
			'declare function internalFn(value: number): string;',
		),
	);
	assert.notEqual(await generate(rootDir), before);
});

test('template literal com interpolação preserva o texto literal', async (t) => {
	assert.notEqual(
		normalizeTypeText('type X = `${string}a  b`;'),
		normalizeTypeText('type X = `${string}a b`;'),
	);
	assert.equal(
		normalizeTypeText('type X = `pre  ${A} mid  ${B} post  `;'),
		'type X = `pre  ${A} mid  ${B} post  `;',
	);

	const files = {
		...baseFiles,
		'shared.d.ts': 'export type SharedTone = `${string}a  b`;\n',
	};
	const { rootDir, write } = await makeFixture(t, files);
	const before = await generate(rootDir);
	await write('packages/fixture/dist/shared.d.ts', 'export type SharedTone = `${string}a b`;\n');
	assert.notEqual(await generate(rootDir), before);
});

// Matriz das formas de export/reexport suportadas e da natureza registrada
// (valor/tipo/valor+tipo) para cada uma. Um fixture só, várias gerações:
// cada mutação troca uma forma por outra e deve divergir do snapshot base.
const natureFiles = {
	'widget.d.ts': `
		export interface WidgetProps { label: string; }
		export declare const Widget: (props: WidgetProps) => unknown;
		export declare class Klass { value: number; }
		export declare enum Color { Red, Blue }
		export type Size = 'sm' | 'lg';
		export declare const Merged: { enabled: boolean };
		export interface Merged { label: string; }
	`,
	'mid.d.ts': `
		export { Widget as MidWidget } from './widget.js';
		export type { Klass as MidKlass } from './widget.js';
		export { type Color as MidColor } from './widget.js';
	`,
	'index.d.ts': `
		export { Widget, WidgetProps, Size, Merged } from './widget.js';
		export { Klass as KlassValue } from './widget.js';
		export type { Klass as KlassType } from './widget.js';
		export { Color as ColorValue, type Color as ColorType } from './widget.js';
		export { MidWidget, MidKlass, MidColor } from './mid.js';
		import { Widget as LocalWidget } from './widget.js';
		export { LocalWidget };
		import type { Klass as LocalKlass } from './widget.js';
		export { LocalKlass };
		export declare const Direct: number;
		export interface DirectProps { enabled?: boolean; }
	`,
	'extra.d.ts': baseFiles['extra.d.ts'],
};

test('matriz de formas de export registra a natureza valor/tipo/ambos', async (t) => {
	const { rootDir } = await makeFixture(t, natureFiles);
	const snapshot = await generate(rootDir);
	const expected = [
		// Diretos e reexports comuns.
		[/export const Direct: number; \/\/ natureza: valor/, 'const direta'],
		[/export interface DirectProps[^/]*\/\/ natureza: tipo/, 'interface direta'],
		[/export const Widget:.*\/\/ natureza: valor/, 'reexport de const'],
		[/export interface WidgetProps[^/]*\/\/ natureza: tipo/, 'reexport de interface'],
		[/export type Size = 'sm' \| 'lg';.*\/\/ natureza: tipo/, 'reexport de alias'],
		// Classe/enum/mesclado: valor+tipo normalmente, só tipo via export type.
		[
			/export \{ Klass as KlassValue \};\nexport declare class Klass \{ value: number; \} \/\/ natureza: valor\+tipo/,
			'classe normal',
		],
		[
			/export type KlassType = Klass;\nexport declare class Klass \{ value: number; \} \/\/ natureza: tipo/,
			'classe via export type',
		],
		[
			/export \{ Color as ColorValue \};\nexport declare enum Color \{ Red, Blue \} \/\/ natureza: valor\+tipo/,
			'enum normal',
		],
		[
			/export type ColorType = Color;\nexport declare enum Color \{ Red, Blue \} \/\/ natureza: tipo/,
			'enum via export { type }',
		],
		[
			/export const Merged: \{ enabled: boolean; \};\nexport interface Merged \{ label: string; \} \/\/ natureza: valor\+tipo/,
			'const+interface mesclados',
		],
		// Cadeias de reexport: elo type-only no meio contamina o final.
		[/export const MidWidget:.*\/\/ natureza: valor/, 'cadeia comum'],
		[
			/export type MidKlass = Klass;\nexport declare class Klass \{ value: number; \} \/\/ natureza: tipo/,
			'cadeia com export type no meio',
		],
		[
			/export type MidColor = Color;\nexport declare enum Color \{ Red, Blue \} \/\/ natureza: tipo/,
			'cadeia com export { type } no meio',
		],
		// Import local + export local.
		[/export const LocalWidget:.*\/\/ natureza: valor/, 'import + export local'],
		[
			/export type LocalKlass = Klass;\nexport declare class Klass \{ value: number; \} \/\/ natureza: tipo/,
			'import type + export local',
		],
	];
	for (const [pattern, label] of expected) {
		assert.match(snapshot, pattern, label);
	}
});

test('trocar export normal por export type diverge (direto e na cadeia)', async (t) => {
	const { rootDir, write } = await makeFixture(t, natureFiles);
	const before = await generate(rootDir);

	// Direto: Widget passa a ser só tipo, mesma assinatura.
	await write(
		'packages/fixture/dist/index.d.ts',
		natureFiles['index.d.ts'].replace(
			"export { Widget, WidgetProps, Size, Merged } from './widget.js';",
			"export { type Widget, WidgetProps, Size, Merged } from './widget.js';",
		),
	);
	const direct = await generate(rootDir);
	assert.notEqual(direct, before);
	assert.match(direct, /export const Widget:.*\/\/ natureza: tipo/);

	// Na cadeia: elo intermediário vira type-only, entrypoint intacto.
	await write('packages/fixture/dist/index.d.ts', natureFiles['index.d.ts']);
	await write(
		'packages/fixture/dist/mid.d.ts',
		natureFiles['mid.d.ts'].replace(
			"export { Widget as MidWidget } from './widget.js';",
			"export type { Widget as MidWidget } from './widget.js';",
		),
	);
	const chained = await generate(rootDir);
	assert.notEqual(chained, before);
	assert.match(chained, /export const MidWidget:.*\/\/ natureza: tipo/);
});

// Matriz de referências qualificadas: namespace de módulo, namespace
// aninhado, heritage, typeof e import type qualificado. A declaração
// interna alcançável é a do membro final, não a do namespace.
const qualifiedFiles = {
	'models.d.ts': `
		export interface InternalProps { item: string; }
		export interface BaseProps { base: boolean; }
		export declare const make: () => InternalProps;
		export declare namespace Sub {
			interface DeepProps { deep: number; }
		}
	`,
	'index.d.ts': `
		import type * as Models from './models.js';
		export interface PublicProps {
			item: Models.InternalProps;
			deep: Models.Sub.DeepProps;
			viaImport: import('./models.js').InternalProps;
		}
		export interface ChildProps extends Models.BaseProps { extra: string; }
		export declare const api: typeof Models.make;
	`,
	'extra.d.ts': baseFiles['extra.d.ts'],
};

test('referências qualificadas coletam a declaração do membro final', async (t) => {
	const { rootDir, write } = await makeFixture(t, qualifiedFiles);
	const before = await generate(rootDir);
	for (const name of ['InternalProps', 'BaseProps', 'DeepProps', 'make']) {
		assert.match(before, new RegExp(`// packages/fixture/dist/models\\.d\\.ts#${name}`), name);
	}
	assert.match(before, /interface InternalProps \{ item: string; \}/);
	assert.match(before, /interface DeepProps \{ deep: number; \}/);

	// Alterar só a propriedade do membro qualificado diverge.
	await write(
		'packages/fixture/dist/models.d.ts',
		qualifiedFiles['models.d.ts'].replace('item: string', 'item: number'),
	);
	assert.notEqual(await generate(rootDir), before);

	// Idem para o namespace aninhado.
	await write(
		'packages/fixture/dist/models.d.ts',
		qualifiedFiles['models.d.ts'].replace('deep: number', 'deep: string'),
	);
	assert.notEqual(await generate(rootDir), before);
});

// Wildcards: o símbolo de um `export *` não é alias e não carrega o
// ExportDeclaration intermediário; a natureza precisa vir dos caminhos
// efetivos de reexportação, incluindo cadeias mistas e caminhos
// alternativos de valor. Export explícito sombreia wildcard.
const wildcardWidget = `
	export interface WidgetProps { label: string; }
	export declare const Widget: (props: WidgetProps) => unknown;
	export declare class Klass { value: number; }
`;

test('wildcard normal vs type-only registra natureza distinta', async (t) => {
	const { rootDir, write } = await makeFixture(t, {
		'widget.d.ts': wildcardWidget,
		'mid.d.ts': "export * from './widget.js';\n",
		'index.d.ts': "export * from './mid.js';\n",
		'extra.d.ts': baseFiles['extra.d.ts'],
	});
	const normal = await generate(rootDir);
	assert.match(normal, /export const Widget:.*\/\/ natureza: valor/);
	assert.match(
		normal,
		/export declare class Klass \{ value: number; \} \/\/ natureza: valor\+tipo/,
	);
	assert.match(normal, /export interface WidgetProps[^/]*\/\/ natureza: tipo/);

	// Type-only no entrypoint.
	await write('packages/fixture/dist/index.d.ts', "export type * from './mid.js';\n");
	const typeOnlyEntry = await generate(rootDir);
	assert.notEqual(typeOnlyEntry, normal);
	assert.match(typeOnlyEntry, /export const Widget:.*\/\/ natureza: tipo/);
	assert.match(typeOnlyEntry, /class Klass[^/]*\/\/ natureza: tipo/);

	// Type-only só no elo intermediário da cadeia.
	await write('packages/fixture/dist/index.d.ts', "export * from './mid.js';\n");
	await write('packages/fixture/dist/mid.d.ts', "export type * from './widget.js';\n");
	const typeOnlyMid = await generate(rootDir);
	assert.notEqual(typeOnlyMid, normal);
	assert.match(typeOnlyMid, /export const Widget:.*\/\/ natureza: tipo/);
});

test('caminhos alternativos e precedência decidem a natureza do wildcard', async (t) => {
	const { rootDir, write } = await makeFixture(t, {
		'widget.d.ts': wildcardWidget,
		'mid.d.ts': "export * from './widget.js';\n",
		'index.d.ts': "export type * from './widget.js';\nexport * from './mid.js';\n",
		'extra.d.ts': baseFiles['extra.d.ts'],
	});
	// Um caminho type-only e outro de valor: disponibilidade em runtime existe.
	const alternative = await generate(rootDir);
	assert.match(alternative, /export const Widget:.*\/\/ natureza: valor/);
	assert.match(alternative, /class Klass[^/]*\/\/ natureza: valor\+tipo/);

	// Cadeia mista: wildcard type-only + named de valor só para Widget.
	await write(
		'packages/fixture/dist/index.d.ts',
		"export type * from './mid.js';\nexport { Widget } from './widget.js';\n",
	);
	const mixed = await generate(rootDir);
	assert.match(mixed, /export const Widget:.*\/\/ natureza: valor/);
	assert.match(mixed, /class Klass[^/]*\/\/ natureza: tipo/);

	// Export explícito type-only sombreia o wildcard de valor.
	await write(
		'packages/fixture/dist/index.d.ts',
		"export type { Widget } from './widget.js';\nexport * from './widget.js';\n",
	);
	const shadowed = await generate(rootDir);
	assert.match(shadowed, /export const Widget:.*\/\/ natureza: tipo/);
	assert.match(shadowed, /class Klass[^/]*\/\/ natureza: valor\+tipo/);
});

// Classe exportada entra pela declaração completa: membros de instância,
// estáticos, construtor e heritage — `typeof Klass` esconderia todos.
const classWidget = `
	import type { SharedTone } from './shared.js';
	declare class Base { baseMethod(): void; }
	interface KlassOptions { flag?: boolean; tone?: SharedTone; }
	export declare class Klass extends Base {
		constructor(value: number, options?: KlassOptions);
		readonly value: number;
		static create(): Klass;
		static readonly kind: 'klass';
		method(input: string): SharedTone;
	}
	export interface WidgetProps { label: string; }
	export type WidgetSize = 'sm';
	export declare const Widget: (props: WidgetProps) => unknown;
`;

test('classe exportada serializa membros, estáticos e construtor', async (t) => {
	const { rootDir, write } = await makeFixture(t, {
		...baseFiles,
		'widget.d.ts': classWidget,
		'index.d.ts': `${baseFiles['index.d.ts']}\nexport { Klass } from './widget.js';\n`,
	});
	const before = await generate(rootDir);
	assert.match(before, /export declare class Klass extends Base \{/);
	assert.match(before, /constructor\(value: number, options\?: KlassOptions\);/);
	assert.match(before, /readonly value: number;/);
	assert.match(before, /static create\(\): Klass;/);
	assert.match(before, /static readonly kind: 'klass';/);
	assert.match(before, /method\(input: string\): SharedTone;/);
	assert.match(before, /\} \/\/ natureza: valor\+tipo/);
	// Tipos alcançáveis pela classe: base, opções e dependência transitiva.
	assert.match(before, /#Base/);
	assert.match(before, /#KlassOptions/);
	assert.match(before, /#SharedTone/);

	// Alterar só um membro, só o construtor ou só um estático diverge.
	for (const mutated of [
		classWidget.replace('readonly value: number;', 'readonly value: string;'),
		classWidget.replace('constructor(value: number', 'constructor(value: string'),
		classWidget.replace('static create(): Klass;', 'static create(): Base;'),
	]) {
		await write('packages/fixture/dist/widget.d.ts', mutated);
		assert.notEqual(await generate(rootDir), before);
	}

	// Classe renomeada no reexport preserva nome público e declaração.
	await write('packages/fixture/dist/widget.d.ts', classWidget);
	await write(
		'packages/fixture/dist/index.d.ts',
		`${baseFiles['index.d.ts']}\nexport { Klass as PublicKlass } from './widget.js';\n`,
	);
	const renamed = await generate(rootDir);
	assert.match(renamed, /export \{ Klass as PublicKlass \};/);
	assert.match(renamed, /export declare class Klass extends Base \{/);
});

// Símbolos mesclados: todas as declarações entram, independente da ordem
// no fonte — const+interface nas duas ordens geram o mesmo snapshot.
test('símbolo mesclado serializa todas as declarações em qualquer ordem', async (t) => {
	const constFirst = `
		export declare const Merged: { enabled: boolean };
		export interface Merged { label: string; }
		export interface MergedFirst { first: string; }
		export declare const MergedFirst: { enabled: boolean };
		export declare const WithNs: { enabled: boolean };
		export declare namespace WithNs { interface Inner { x: string; } }
	`;
	const { rootDir, write } = await makeFixture(t, {
		'index.d.ts': "export { Merged, MergedFirst, WithNs } from './merged.js';\n",
		'merged.d.ts': constFirst,
		'extra.d.ts': baseFiles['extra.d.ts'],
	});
	const before = await generate(rootDir);
	assert.match(before, /export const Merged: \{ enabled: boolean; \};/);
	assert.match(before, /export interface Merged \{ label: string; \} \/\/ natureza: valor\+tipo/);
	assert.match(before, /export const MergedFirst: \{ enabled: boolean; \};/);
	assert.match(
		before,
		/export interface MergedFirst \{ first: string; \} \/\/ natureza: valor\+tipo/,
	);
	assert.match(before, /export declare namespace WithNs \{ interface Inner \{ x: string; \} \}/);

	// Inverter a ordem das declarações mescladas não muda o snapshot.
	await write(
		'packages/fixture/dist/merged.d.ts',
		`
		export interface Merged { label: string; }
		export declare const Merged: { enabled: boolean };
		export declare const MergedFirst: { enabled: boolean };
		export interface MergedFirst { first: string; }
		export declare namespace WithNs { interface Inner { x: string; } }
		export declare const WithNs: { enabled: boolean };
	`,
	);
	assert.equal(await generate(rootDir), before);

	// Alterar só a interface mesclada (ou só o namespace) diverge.
	await write(
		'packages/fixture/dist/merged.d.ts',
		constFirst.replace('label: string', 'label: number'),
	);
	assert.notEqual(await generate(rootDir), before);
	await write('packages/fixture/dist/merged.d.ts', constFirst.replace('x: string', 'x: number'));
	assert.notEqual(await generate(rootDir), before);
});
