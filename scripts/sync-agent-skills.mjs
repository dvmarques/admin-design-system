#!/usr/bin/env node
// Expõe as skills próprias de `.agents/skills` (fonte canônica, lida por Codex e
// Cursor) em `.claude/skills` (lida pelo Claude Code) por symlinks relativos, o
// mesmo padrão que `openspec update` usa para as skills do OpenSpec. Requer
// `core.symlinks=true` no Windows. As skills do OpenSpec são geradas pelo CLI e
// ficam fora desta sincronização.
import { lstat, mkdir, readFile, readlink, rm, symlink } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);

export const linkTarget = (name) => `../../.agents/skills/${name}`;

async function isExpectedLink(path, name) {
	const stat = await lstat(path).catch(() => null);
	if (!stat?.isSymbolicLink()) return false;
	return (await readlink(path)).replaceAll('\\', '/') === linkTarget(name);
}

export async function findDrift(names, target) {
	const drift = [];
	for (const name of names)
		if (!(await isExpectedLink(new URL(name, target), name))) drift.push(name);
	return drift;
}

export async function syncLinks(names, target) {
	await mkdir(target, { recursive: true });
	const drift = await findDrift(names, target);
	for (const name of drift) {
		await rm(new URL(name, target), { recursive: true, force: true });
		await symlink(linkTarget(name), new URL(name, target), 'dir');
	}
	return drift;
}

async function main() {
	const lock = JSON.parse(await readFile(new URL('skills-lock.json', root), 'utf8'));
	const names = Object.keys(lock.skills);
	const target = new URL('.claude/skills/', root);

	if (process.argv.includes('--check')) {
		const drift = await findDrift(names, target);
		if (drift.length > 0)
			throw new Error(
				`Skills sem symlink para .agents/skills em .claude/skills: ${drift.join(', ')}. Execute npm run sync:agent-skills.`,
			);
		return;
	}
	for (const name of await syncLinks(names, target)) console.log(`vinculada: ${name}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
