#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { open, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { assertPublicationRef } from './release-publication-ref.mjs';

export const PACKAGE_ORDER = ['tokens', 'components', 'highlighted-code', 'admin'];
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const REGISTRY = 'https://registry.npmjs.org';
const NAME = (part) => '@dvmarques/admin-ds-' + part;
const INTERNAL_PACKAGE_NAMES = new Set(PACKAGE_ORDER.map(NAME));
export const REGISTRY_CONFIRMATION = Object.freeze({
	maxAttempts: 60,
	maxDurationMs: 600_000,
	initialDelayMs: 2_500,
	maxDelayMs: 15_000,
});
export const FINAL_REGISTRY_CONFIRMATION = Object.freeze({
	...REGISTRY_CONFIRMATION,
	maxAttempts: 12,
	maxDurationMs: 60_000,
});
const TRANSIENT_NETWORK_CODES = new Set([
	'ECONNRESET',
	'ETIMEDOUT',
	'EAI_AGAIN',
	'ENOTFOUND',
	'ECONNREFUSED',
	'EHOSTUNREACH',
	'ENETUNREACH',
	'UND_ERR_CONNECT_TIMEOUT',
]);

function isTransientRegistryError(error) {
	return (
		error?.retryableRegistry === true ||
		error?.name === 'TimeoutError' ||
		TRANSIENT_NETWORK_CODES.has(error?.code) ||
		TRANSIENT_NETWORK_CODES.has(error?.cause?.code)
	);
}

function asTransientRegistryError(error, { timedOut = false } = {}) {
	const transient = new Error('Falha temporária de rede no registry npm.', { cause: error });
	if (timedOut || error?.name === 'TimeoutError') transient.name = 'TimeoutError';
	transient.retryableRegistry = true;
	return transient;
}

function registryFailureReason(error) {
	if (Number.isInteger(error?.registryStatus)) return 'HTTP ' + error.registryStatus;
	if (error?.name === 'TimeoutError') return 'timeout HTTP';
	const code = [error?.code, error?.cause?.code].find((value) =>
		TRANSIENT_NETWORK_CODES.has(value),
	);
	if (code) return 'falha de rede (' + code + ')';
	if (isTransientRegistryError(error)) return 'falha transitória de rede';
	if (error instanceof SyntaxError) return 'JSON inválido';
	if (typeof error?.message === 'string' && error.message.trim()) return error.message;
	return 'erro permanente do registry';
}

async function confirmRegistryVersion(item, { getVersion, sleep, now, phase, limits }) {
	const startedAt = now();
	let reads = 0;
	let lastReason = 'versão não visível (HTTP 404)';
	const diagnostic = (reason) =>
		`${phase}: ${item.name}@${item.version} | tentativa ${reads}/${limits.maxAttempts} | ` +
		`${Math.round(now() - startedAt)} ms decorridos | motivo: ${reason}`;
	while (reads < limits.maxAttempts) {
		const remainingMs = limits.maxDurationMs - (now() - startedAt);
		if (remainingMs <= 0) break;

		reads += 1;
		let remote;
		try {
			remote = await getVersion(
				item.name,
				item.version,
				Math.min(30_000, Math.max(1, Math.ceil(remainingMs))),
			);
			lastReason = 'versão não visível (HTTP 404)';
		} catch (error) {
			lastReason = registryFailureReason(error);
			if (!isTransientRegistryError(error)) {
				throw new Error(diagnostic(lastReason), { cause: error });
			}
		}
		if (remote) {
			try {
				assert.equal(remote.name, item.name, 'Registry devolveu nome diferente.');
				assert.equal(remote.version, item.version, 'Registry devolveu versão diferente.');
				verifyIntegrity(remote.dist?.integrity, item.integrity, item.name);
			} catch (error) {
				throw new Error(diagnostic(error.message), { cause: error });
			}
			if (now() - startedAt <= limits.maxDurationMs) {
				console.log(diagnostic('identidade e integridade confirmadas'));
				return remote;
			}
			lastReason = 'resposta recebida após o deadline';
		}
		console.log(diagnostic(lastReason));
		if (reads === limits.maxAttempts) break;

		const timeLeftMs = limits.maxDurationMs - (now() - startedAt);
		if (timeLeftMs <= 0) break;
		const backoffMs = Math.min(
			limits.maxDelayMs,
			Math.round(limits.initialDelayMs * 1.5 ** (reads - 1)),
		);
		await sleep(Math.min(backoffMs, timeLeftMs));
	}
	const limitSeconds = limits.maxDurationMs / 1000;
	throw new Error(
		`${phase} não confirmada no registry: ${item.name}@${item.version} ` +
			`(${reads} leituras; ${Math.round(now() - startedAt)} ms decorridos; ` +
			`janela de até ${limitSeconds} s; motivo: ${lastReason}). ` +
			'Confira nome, versão e integridade no npm e reexecute com o mesmo artifact ID.',
	);
}

function verifyVersion(version) {
	if (!/^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/.test(version)) {
		throw new Error('Versão SemVer estável inválida.');
	}
}

export function verifyIntegrity(actual, expected, label) {
	if (!actual || actual !== expected) {
		throw new Error('Integridade divergente para ' + label + '; publicação bloqueada.');
	}
}

async function readRegularFile(file) {
	const handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW);
	try {
		const stat = await handle.stat();
		assert.ok(stat.isFile(), 'Arquivo regular esperado: ' + file);
		return await handle.readFile();
	} finally {
		await handle.close();
	}
}

async function verifyPrivateManifests(root) {
	for (const file of ['package.json', 'apps/admin-demo/package.json', 'apps/docs/package.json']) {
		const manifest = JSON.parse(await readFile(join(root, file), 'utf8'));
		assert.equal(manifest.private, true, file + ' deve permanecer privado');
	}
}

export async function makePlan(version, releaseSha, directory, root = ROOT) {
	verifyVersion(version);
	if (!/^[a-f0-9]{40}$/.test(releaseSha)) throw new Error('Commit de release inválido.');
	await verifyPrivateManifests(root);
	const rootManifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
	assert.equal(rootManifest.version, version, 'Raiz não coincide com release aprovada.');
	const entries = await readdir(directory);
	const expectedTarballs = PACKAGE_ORDER.map(
		(part) => 'dvmarques-admin-ds-' + part + '-' + version + '.tgz',
	).sort();
	assert.deepEqual(
		entries.sort(),
		expectedTarballs,
		'Inventário de tarballs/artifacts inesperado.',
	);
	const packages = [];
	for (const part of PACKAGE_ORDER) {
		const name = NAME(part);
		const manifest = JSON.parse(
			await readFile(join(root, 'packages', part, 'package.json'), 'utf8'),
		);
		assert.equal(manifest.name, name);
		assert.equal(manifest.version, version);
		assert.equal(manifest.private, false, name + ' não habilitado para publicação.');
		assert.equal(manifest.publishConfig?.access, 'public');
		assert.equal(manifest.license, 'MIT');
		if (part === 'admin') {
			assert.equal(manifest.peerDependencies?.[NAME('components')], version);
		}
		const file = 'dvmarques-admin-ds-' + part + '-' + version + '.tgz';
		const bytes = await readRegularFile(join(directory, file));
		assert.ok(bytes.length > 0, 'Tarball vazio: ' + file);
		packages.push({
			name,
			version,
			file,
			integrity: 'sha512-' + createHash('sha512').update(bytes).digest('base64'),
			sha256: createHash('sha256').update(bytes).digest('hex'),
		});
	}
	return { schemaVersion: 1, version, releaseSha, packages };
}

function inspectArchive(item, bytes) {
	const result = spawnSync('tar', ['-xzOf', '-', 'package/package.json'], {
		input: bytes,
		encoding: 'utf8',
		maxBuffer: 256 * 1024,
	});
	if (result.status !== 0 || !result.stdout) {
		throw new Error('Tarball inválido ou sem package.json: ' + item.name);
	}
	let manifest;
	try {
		manifest = JSON.parse(result.stdout);
	} catch {
		throw new Error('Manifest inválido no tarball: ' + item.name);
	}
	assert.equal(manifest.name, item.name, 'Nome no tarball diverge da publicação.');
	assert.equal(manifest.version, item.version, 'Versão no tarball diverge da publicação.');
	assert.equal(manifest.private, false, 'Tarball privado bloqueado.');
	assert.equal(manifest.publishConfig?.access, 'public', 'Tarball sem acesso público.');
	assert.equal(manifest.license, 'MIT', 'Licença inesperada.');
	assert.equal(
		manifest.repository?.url,
		'git+https://github.com/dvmarques/admin-design-system.git',
		'Repositório de origem inesperado.',
	);
	for (const field of [
		'dependencies',
		'devDependencies',
		'peerDependencies',
		'optionalDependencies',
	]) {
		for (const [name, value] of Object.entries(manifest[field] ?? {})) {
			if (INTERNAL_PACKAGE_NAMES.has(name)) {
				assert.equal(value, item.version, 'Dependência interna divergente: ' + name);
			}
		}
	}
	if (item.name === NAME('admin')) {
		assert.equal(
			manifest.peerDependencies?.[NAME('components')],
			item.version,
			'Dependência components divergente.',
		);
	}
}

export async function verifyPlan(plan, version, releaseSha, directory) {
	verifyVersion(version);
	assert.equal(plan.schemaVersion, 1);
	assert.equal(plan.version, version, 'Versão do artifact diverge da release.');
	assert.equal(plan.releaseSha, releaseSha, 'Artifact de outro commit de release.');
	assert.equal(plan.packages?.length, 4);
	assert.deepEqual(
		plan.packages.map((item) => item.name),
		PACKAGE_ORDER.map(NAME),
	);
	const tarballs = (await readdir(directory)).filter((name) => name.endsWith('.tgz')).sort();
	assert.deepEqual(tarballs, plan.packages.map((item) => item.file).sort());
	for (const item of plan.packages) {
		assert.equal(item.version, version);
		const expectedFile = item.name.slice(1).replace('/', '-') + '-' + version + '.tgz';
		assert.equal(item.file, expectedFile, 'Caminho de tarball inesperado.');
		const bytes = await readRegularFile(join(directory, item.file));
		verifyIntegrity(
			'sha512-' + createHash('sha512').update(bytes).digest('base64'),
			item.integrity,
			item.name,
		);
		verifyIntegrity(createHash('sha256').update(bytes).digest('hex'), item.sha256, item.name);
		inspectArchive(item, bytes);
	}
	return plan;
}

export async function publishPlan(
	plan,
	{ getVersion, publishTarball, sleep = delay, now = () => globalThis.performance.now() },
) {
	// Examinar o estado INTEIRO antes da primeira publicação, evitando falha tardia previsível.
	const existing = new Map();
	for (const item of plan.packages) {
		const remote = await getVersion(item.name, item.version);
		if (remote) {
			assert.equal(remote.name, item.name, 'Registry devolveu nome diferente.');
			assert.equal(remote.version, item.version, 'Registry devolveu versão diferente.');
			verifyIntegrity(remote.dist?.integrity, item.integrity, item.name);
		}
		existing.set(item.name, Boolean(remote));
	}
	for (const item of plan.packages) {
		if (existing.get(item.name)) {
			console.log('Já publicado com integridade correta: ' + item.name);
			continue;
		}
		if (item.name === NAME('admin')) {
			const dependency = await getVersion(NAME('components'), item.version);
			if (!dependency) throw new Error('Dependência components ausente no registry.');
			verifyIntegrity(
				dependency.dist?.integrity,
				plan.packages.find((part) => part.name === NAME('components')).integrity,
				NAME('components'),
			);
		}
		await publishTarball(item);
		await confirmRegistryVersion(item, {
			getVersion,
			sleep,
			now,
			phase: 'Publicação',
			limits: REGISTRY_CONFIRMATION,
		});
	}
	for (const item of plan.packages) {
		await confirmRegistryVersion(item, {
			getVersion,
			sleep,
			now,
			phase: 'Verificação final',
			limits: FINAL_REGISTRY_CONFIRMATION,
		});
	}
	console.log('Quatro pacotes npm confirmados com SHA-512 idêntico aos tarballs validados.');
}

export async function registryVersion(name, version, timeoutMs = 30_000) {
	const url = REGISTRY + '/' + encodeURIComponent(name) + '/' + encodeURIComponent(version);
	const requestTimeoutMs = Math.max(1, Math.min(30_000, Math.ceil(timeoutMs)));
	const signal = globalThis.AbortSignal.timeout(requestTimeoutMs);
	let response;
	try {
		response = await globalThis.fetch(url, {
			signal,
			headers: { accept: 'application/json' },
			cache: 'no-store',
		});
	} catch (error) {
		if (
			error?.name !== 'TimeoutError' &&
			!(error instanceof TypeError) &&
			!TRANSIENT_NETWORK_CODES.has(error?.code) &&
			!TRANSIENT_NETWORK_CODES.has(error?.cause?.code)
		) {
			throw error;
		}
		throw asTransientRegistryError(error, { timedOut: error?.name === 'TimeoutError' });
	}
	if (response.status === 404) return null;
	if (!response.ok) {
		const message = 'Falha ao consultar registry npm: HTTP ' + response.status;
		const error = new Error(message);
		error.registryStatus = response.status;
		error.retryableRegistry =
			response.status === 429 || (response.status >= 500 && response.status <= 599);
		throw error;
	}
	try {
		const remote = await response.json();
		if (!remote || typeof remote !== 'object' || Array.isArray(remote)) {
			throw new SyntaxError('JSON inválido do registry npm.');
		}
		return remote;
	} catch (error) {
		if (error instanceof SyntaxError) {
			throw new SyntaxError('JSON inválido do registry npm.', { cause: error });
		}
		const timedOut = signal.aborted && signal.reason?.name === 'TimeoutError';
		if (!timedOut && !isTransientRegistryError(error) && !(error instanceof TypeError)) {
			throw error;
		}
		throw asTransientRegistryError(error, {
			timedOut: timedOut || error?.name === 'TimeoutError',
		});
	}
}

function npmPublish(tarball) {
	return new Promise((done, fail) => {
		const child = spawn(
			'npm',
			[
				'publish',
				tarball,
				'--access',
				'public',
				'--provenance',
				'--ignore-scripts',
				'--registry',
				REGISTRY,
			],
			{ stdio: 'inherit', env: process.env },
		);
		child.on('error', fail);
		child.on('close', (code) => {
			if (code === 0) done();
			else fail(new Error('npm publish falhou com código ' + code));
		});
	});
}

export function requireTrustedPublisher(releaseSha) {
	assert.equal(process.env.GITHUB_ACTIONS, 'true', 'Publicação requer GitHub Actions.');
	assert.equal(process.env.GITHUB_REPOSITORY, 'dvmarques/admin-design-system');
	assert.equal(process.env.GITHUB_REF_NAME, 'master', 'Disparo deve ser feito em master.');
	assertPublicationRef(process.env.GITHUB_REF, process.env.GITHUB_SHA, releaseSha);
	assert.equal(
		process.env.GITHUB_WORKFLOW_REF,
		'dvmarques/admin-design-system/.github/workflows/release.yml@refs/heads/master',
		'Workflow OIDC inesperado.',
	);
	assert.ok(
		process.env.ACTIONS_ID_TOKEN_REQUEST_URL && process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN,
		'Token OIDC indisponível: configurar id-token: write no job npm.',
	);
	assert.ok(
		!process.env.NPM_TOKEN && !process.env.NODE_AUTH_TOKEN,
		'Tokens npm permanentes não são permitidos no job de publicação.',
	);
}

async function main() {
	const [operation, version, sha, dirArg] = process.argv.slice(2);
	const directory = resolve(dirArg || '');
	if (!['plan', 'publish'].includes(operation)) throw new Error('Modo esperado: plan ou publish.');
	if (!dirArg) throw new Error('Diretório de tarballs é obrigatório.');
	if (operation === 'plan') {
		const plan = await makePlan(version, sha, directory);
		await writeFile(join(directory, 'publication-plan.json'), JSON.stringify(plan, null, 2) + '\n');
		console.log('Plano validado para ' + version + ' no commit ' + sha + '; sem publicar.');
		return;
	}
	requireTrustedPublisher(sha);
	const plan = JSON.parse(await readFile(join(directory, 'publication-plan.json'), 'utf8'));
	await verifyPlan(plan, version, sha, directory);
	await publishPlan(plan, {
		getVersion: registryVersion,
		publishTarball: (item) => npmPublish(join(directory, item.file)),
	});
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main().catch((error) => {
		console.error(error.message);
		process.exitCode = 1;
	});
}
