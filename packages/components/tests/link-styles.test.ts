import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

const css = await readFile(resolve(import.meta.dirname, '../dist/styles.css'), 'utf8');

it('distributes scoped link styles and semantic overrides', () => {
	for (const selector of [
		'a.ads-link',
		'a.ads-link:visited',
		'a.ads-link:hover',
		'a.ads-link:focus-visible',
	]) {
		expect(css).toContain(selector);
	}
	for (const token of [
		'--ads-link-color',
		'--ads-link-visited-color',
		'--ads-link-hover-color',
		'--ads-link-focus-color',
	]) {
		expect(css).toContain(token);
	}
});
