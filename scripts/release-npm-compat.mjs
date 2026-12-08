import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { approveChangelog } from './release-changelog.mjs';
import { discoverManifests, nextPatch, readJson } from './release-utils.mjs';

const source = fileURLToPath(new URL('../', import.meta.url));
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'Execute por npm run test:release:npm-compat.');

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'ads-npm-compat-'));
const run = (command, args, options = {}) =>
	execFileSync(command, args, { cwd: root, stdio: 'inherit', ...options });
const node = (args, options) => run(process.execPath, args, options);
const npm = (args, options) => node([npmCli, ...args], options);
const version = (await readJson(path.join(source, 'package.json'))).version;
const target = nextPatch(version);

function externalDependencies(lock) {
	return Object.fromEntries(
		Object.entries(lock.packages)
			.filter(([name, entry]) => name.includes('node_modules/') && !entry.link)
			.map(([name, entry]) => [
				name,
				{ version: entry.version, resolved: entry.resolved, integrity: entry.integrity },
			]),
	);
}

try {
	// Fixture descartável: manifests e lockfile reais, changelog sintético sem publicação.
	for (const relative of [...(await discoverManifests(source)), 'package-lock.json']) {
		const destination = path.join(root, relative);
		await fs.mkdir(path.dirname(destination), { recursive: true });
		await fs.copyFile(path.join(source, relative), destination);
	}
	const changelog = '### [' + target + '] - Em andamento\n\n#### Added\n\n- Fixture de teste.\n';
	await fs.writeFile(path.join(root, 'CHANGELOG.md'), approveChangelog(changelog, target));
	run('git', ['init', '--initial-branch', 'release/' + target]);
	run('git', ['add', '.']);
	run('git', [
		'-c',
		'user.name=Release compatibility test',
		'-c',
		'user.email=release-test@example.invalid',
		'-c',
		'commit.gpgsign=false',
		'commit',
		'-m',
		'Fixture de teste',
	]);
	const selectedVersion = npm(['--version'], { encoding: 'utf8', stdio: 'pipe' }).trim();
	if (process.env.EXPECTED_NPM_VERSION) {
		assert.equal(selectedVersion, process.env.EXPECTED_NPM_VERSION);
	}
	console.log('npm de preparação: ' + selectedVersion);
	node([path.join(source, 'scripts/prepare-release.mjs'), target]);
	node([path.join(source, 'scripts/validate-release.mjs'), target]);

	const before = await readJson(path.join(source, 'package-lock.json'));
	const after = await readJson(path.join(root, 'package-lock.json'));
	assert.deepEqual(externalDependencies(after), externalDependencies(before));

	// Confirma instalação com a versão de referência, sem alterar a automação de release.
	const reference = ['exec', '--yes', '--package=npm@11.19.1', '--', 'npm'];
	const referenceVersion = npm([...reference, '--version'], {
		encoding: 'utf8',
		stdio: 'pipe',
	}).trim();
	assert.equal(referenceVersion, '11.19.1');
	npm([...reference, 'ci', '--ignore-scripts', '--no-audit', '--no-fund']);
	console.log('Preparação e instalação com npm de referência validadas.');
} finally {
	await fs.rm(root, { recursive: true, force: true });
}
