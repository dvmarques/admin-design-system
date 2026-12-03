import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readlink, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { findDrift, linkTarget, syncLinks } from './sync-agent-skills.mjs';

async function workspace() {
	const dir = await mkdtemp(join(tmpdir(), 'agent-skills-'));
	await mkdir(join(dir, '.agents/skills/a'), { recursive: true });
	await writeFile(join(dir, '.agents/skills/a/SKILL.md'), 'a');
	const target = pathToFileURL(join(dir, '.claude/skills/'));
	return { dir, target };
}

test('detecta skill ausente, cópia e symlink com destino errado', async () => {
	const { dir, target } = await workspace();
	try {
		await mkdir(join(dir, '.claude/skills/copia'), { recursive: true });
		await symlink('../../.agents/skills/outra', join(dir, '.claude/skills/errada'), 'dir');
		assert.deepEqual(await findDrift(['ausente', 'copia', 'errada'], target), [
			'ausente',
			'copia',
			'errada',
		]);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test('sincroniza symlinks relativos de forma idempotente', async () => {
	const { dir, target } = await workspace();
	try {
		await mkdir(join(dir, '.claude/skills/a'), { recursive: true });
		assert.deepEqual(await syncLinks(['a'], target), ['a']);
		assert.equal(await readlink(join(dir, '.claude/skills/a')), linkTarget('a'));
		assert.deepEqual(await findDrift(['a'], target), []);
		assert.deepEqual(await syncLinks(['a'], target), []);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
