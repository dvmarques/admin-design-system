import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function validDate(value) {
	return (
		typeof value === 'string' &&
		/^\d{4}-\d{2}-\d{2}$/.test(value) &&
		!Number.isNaN(Date.parse(value + 'T00:00:00Z')) &&
		new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value
	);
}

export function validatePolicy(policy) {
	if (
		policy?.schemaVersion !== 1 ||
		!Array.isArray(policy.allowed) ||
		policy.allowed.length === 0 ||
		policy.allowed.some((id) => typeof id !== 'string' || !/^[A-Za-z0-9.-]+$/.test(id)) ||
		new Set(policy.allowed).size !== policy.allowed.length ||
		!Array.isArray(policy.exceptions)
	) {
		throw new Error('Política de licenças inválida');
	}
	const keys = new Set();
	for (const entry of policy.exceptions) {
		if (
			!entry ||
			['path', 'package', 'version', 'license', 'owner', 'justification', 'evidence'].some(
				(key) => typeof entry[key] !== 'string' || !entry[key].trim(),
			) ||
			!entry.path.includes('node_modules/') ||
			!['development', 'runtime-or-unknown'].includes(entry.scope) ||
			entry.justification.trim().length < 20 ||
			!validDate(entry.reviewBy)
		) {
			throw new Error('Exceção de licença inválida');
		}
		const key = JSON.stringify([
			entry.path,
			entry.package,
			entry.version,
			entry.license,
			entry.scope,
		]);
		if (keys.has(key)) throw new Error('Exceção de licença duplicada');
		keys.add(key);
	}
}

export function evaluateExpression(expression, allowed) {
	if (typeof expression !== 'string' || !expression.trim()) return { status: 'review' };
	// Parse a conservative SPDX subset. Unrecognized syntax cannot become allowed.
	const tokens = expression.match(/\(|\)|[A-Za-z0-9][A-Za-z0-9.+:-]*/g) ?? [];
	if (tokens.join('') !== expression.replace(/\s+/g, '')) return { status: 'review' };
	// Adjacent identifiers need whitespace; a full parse below rejects missing operators.
	let index = 0;
	const severity = { allowed: 0, review: 1, restricted: 2 };
	function atom() {
		const token = tokens[index++];
		if (token === '(') {
			const value = disjunction();
			if (tokens[index++] !== ')') throw new Error('parenthesis');
			return value;
		}
		if (!token || !/^[A-Za-z0-9]/.test(token) || ['AND', 'OR', 'WITH'].includes(token))
			throw new Error('identifier');
		let status = allowed.includes(token)
			? 'allowed'
			: /^(?:A?GPL|SSPL)(?:-|$)/.test(token) || token === 'UNLICENSED'
				? 'restricted'
				: 'review';
		let selected = token;
		if (tokens[index] === 'WITH') {
			index++;
			const exception = tokens[index++];
			if (
				!exception ||
				!/^[A-Za-z0-9.-]+$/.test(exception) ||
				['AND', 'OR', 'WITH'].includes(exception)
			)
				throw new Error('exception');
			// WITH never improves the base status: restricted stays restricted,
			// allowed becomes review (exception needs human review).
			if (severity[status] < severity.review) status = 'review';
			selected += ' WITH ' + exception;
		}
		return { status, selected };
	}
	function conjunction() {
		let left = atom();
		while (tokens[index] === 'AND') {
			index++;
			const right = atom();
			left = {
				status: severity[left.status] >= severity[right.status] ? left.status : right.status,
				selected: '(' + left.selected + ' AND ' + right.selected + ')',
			};
		}
		return left;
	}
	function disjunction() {
		let left = conjunction();
		while (tokens[index] === 'OR') {
			index++;
			const right = conjunction();
			left = severity[left.status] <= severity[right.status] ? left : right;
		}
		return left;
	}
	try {
		const result = disjunction();
		if (index !== tokens.length) return { status: 'review' };
		return result;
	} catch {
		return { status: 'review' };
	}
}

function lockEntries(lock) {
	const entries = [];
	for (const [path, entry] of Object.entries(lock.packages)) {
		if (!path || entry.link) continue;
		const dependency = path.includes('node_modules/');
		const name =
			entry.name ?? (dependency ? path.slice(path.lastIndexOf('node_modules/') + 13) : null);
		if (!name || typeof entry.version !== 'string' || !entry.version)
			throw new Error('Identidade inválida no lockfile: ' + path);
		entries.push({ path, entry, dependency, name, identity: name + '@' + entry.version });
	}
	return entries;
}

function reconcileComponents(entries, components) {
	const byIdentity = new Map();
	for (const component of components) {
		const id = component?.['bom-ref'];
		if (
			typeof id !== 'string' ||
			!id ||
			typeof component.version !== 'string' ||
			!component.version
		)
			throw new Error('Componente SBOM sem identidade/versão: ' + id);
		if (byIdentity.has(id)) throw new Error('Identidade SBOM duplicada: ' + id);
		byIdentity.set(id, component);
	}
	const groups = new Map();
	for (const item of entries) {
		const component = byIdentity.get(item.identity);
		if (!component || component.version !== item.entry.version)
			throw new Error('SBOM não cobre identidade do lockfile: ' + item.path);
		if (!groups.has(item.identity)) groups.set(item.identity, []);
		groups.get(item.identity).push(item);
	}
	for (const id of byIdentity.keys()) {
		if (!groups.has(id)) throw new Error('Componente SBOM fora do lockfile: ' + id);
	}
	return { byIdentity, groups };
}

export function evaluateInventory(
	lock,
	sbom,
	policy,
	today = new Date().toISOString().slice(0, 10),
) {
	validatePolicy(policy);
	if (!validDate(today)) throw new Error('Data de avaliação inválida');
	if (
		lock?.lockfileVersion !== 3 ||
		!lock.packages ||
		!lock.packages[''] ||
		sbom?.bomFormat !== 'CycloneDX' ||
		!Array.isArray(sbom.components) ||
		sbom.metadata?.component?.version !== lock.packages[''].version ||
		sbom.metadata.component['bom-ref'] !== lock.packages[''].name + '@' + lock.packages[''].version
	) {
		throw new Error('Lockfile ou SBOM inválido/incompleto');
	}
	const entries = lockEntries(lock);
	const { byIdentity, groups } = reconcileComponents(entries, sbom.components);
	const inventory = [];
	const workspacePaths = [];
	for (const { path, entry, dependency, name, identity } of entries) {
		if (!dependency) {
			workspacePaths.push(path);
			continue;
		}
		const component = byIdentity.get(identity);
		const occurrences = groups.get(identity);
		const sources = new Set(
			occurrences.map(({ entry }) =>
				JSON.stringify([entry.license, entry.integrity, entry.resolved, entry.inBundle === true]),
			),
		);
		const provenanceMatches = sources.size === 1;
		const license = typeof entry.license === 'string' ? entry.license : null;
		const scope = entry.dev === true ? 'development' : 'runtime-or-unknown';
		const sbomLicenses = (Array.isArray(component.licenses) ? component.licenses : []).map(
			(item) => item?.expression ?? item?.license?.id ?? item?.license?.name ?? null,
		);
		const evaluation = evaluateExpression(license, policy.allowed);
		const metadataMatches =
			license !== null && sbomLicenses.length === 1 && sbomLicenses[0] === license;
		const status =
			metadataMatches && provenanceMatches
				? evaluation.status
				: evaluation.status === 'restricted'
					? 'restricted'
					: 'review';
		const exception =
			status !== 'allowed' &&
			license !== null &&
			policy.exceptions.find(
				(item) =>
					item.path === path &&
					item.package === name &&
					item.version === entry.version &&
					item.license === license &&
					item.scope === scope &&
					item.reviewBy >= today,
			);
		inventory.push({
			path,
			package: name,
			version: entry.version,
			scope,
			optional: entry.optional === true,
			devOptional: entry.devOptional === true,
			peer: entry.peer === true,
			bundled: entry.inBundle === true,
			license,
			sbomRef: identity,
			sbomOccurrences: occurrences.length,
			sbomLicenses,
			metadataMatches,
			provenanceMatches,
			selected: evaluation.selected ?? null,
			status: exception ? 'excepted' : status,
			exception: exception || null,
		});
	}
	if (inventory.length === 0) throw new Error('Inventário vazio');
	inventory.sort((a, b) => a.path.localeCompare(b.path));
	const counts = { allowed: 0, review: 0, restricted: 0, excepted: 0 };
	for (const item of inventory) counts[item.status]++;
	return {
		workspacePaths: workspacePaths.sort(),
		coverage: {
			lockfileOccurrences: entries.length,
			sbomIdentities: byIdentity.size,
			sharedIdentities: [...groups.values()].filter((items) => items.length > 1).length,
		},
		counts,
		inventory,
		blockers: inventory.filter((item) => item.status === 'review' || item.status === 'restricted')
			.length,
	};
}

export function exitFor(report, enforce) {
	return enforce && report.blockers > 0 ? 1 : 0;
}

function main() {
	const args = process.argv.slice(2);
	const enforce = args[0] === '--enforce';
	if (enforce) args.shift();
	if (args.length !== 2 || args[0] !== '--output' || !args[1])
		throw new Error('Uso: node scripts/license-audit.mjs [--enforce] --output ARQUIVO');
	const output = args[1];
	mkdirSync(dirname(output), { recursive: true });
	// A failed rerun must not leave the previous successful report in place.
	writeFileSync(
		output,
		JSON.stringify({ schemaVersion: 1, status: 'technical-error' }, null, 2) + '\n',
	);
	const root = fileURLToPath(new URL('../', import.meta.url));
	const rawLock = readFileSync(resolve(root, 'package-lock.json'), 'utf8');
	const config = JSON.parse(
		readFileSync(new URL('../.github/security/license-policy.json', import.meta.url), 'utf8'),
	);
	const npmCli = process.env.npm_execpath;
	const flags = [
		'sbom',
		'--sbom-format=cyclonedx',
		'--package-lock-only',
		'--include=dev',
		'--include=optional',
		'--include=peer',
	];
	// npm run supplies npm_execpath, avoiding shell invocation on Windows.
	if (!npmCli) throw new Error('Execute por npm run check:licenses');
	const result = spawnSync(process.execPath, [npmCli, ...flags], {
		cwd: root,
		encoding: 'utf8',
		timeout: 180000,
		maxBuffer: 40 * 1024 * 1024,
	});
	if (result.error || result.status !== 0 || typeof result.stdout !== 'string')
		throw new Error('Falha operacional ao gerar npm SBOM (exit ' + result.status + ')');
	const sbom = JSON.parse(result.stdout);
	const report = {
		schemaVersion: 1,
		status: 'complete',
		mode: enforce ? 'enforce' : 'advisory',
		commit: process.env.GITHUB_SHA ?? null,
		node: process.version,
		lockSha256: createHash('sha256').update(rawLock).digest('hex'),
		policy: config,
		...evaluateInventory(JSON.parse(rawLock), sbom, config),
	};
	writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
	const countsJson = JSON.stringify(report.counts);
	const message = `Licenças (${report.mode}): ${countsJson}; pendências: ${report.blockers}`;
	console.log(message);
	if (process.env.GITHUB_STEP_SUMMARY)
		appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Licenças de terceiros\n\n${message}\n`);
	process.exitCode = exitFor(report, enforce);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main();
	} catch (error) {
		console.error('Falha na validação de licenças:', error.message);
		process.exitCode = 1;
	}
}
