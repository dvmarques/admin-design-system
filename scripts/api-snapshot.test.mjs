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

const generate = (rootDir) => generateApiSnapshot({ rootDir, packages: ['fixture'] });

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
		(await verifyApiSnapshot({ rootDir, snapshotPath, packages: ['fixture'] })).ok,
		true,
	);

	await write(
		'packages/fixture/dist/widget.d.ts',
		baseFiles['widget.d.ts'].replace('unmountOnCollapse?: boolean', 'unmountOnCollapse: boolean'),
	);
	const result = await verifyApiSnapshot({ rootDir, snapshotPath, packages: ['fixture'] });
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
	const args = ['--root', rootDir, '--snapshot', snapshotPath];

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
