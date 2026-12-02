import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const source = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const { code } = await transform(source, {
	loader: 'css',
	minifyWhitespace: true,
	legalComments: 'inline',
});
await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
await writeFile(new URL('../dist/styles.css', import.meta.url), code);
