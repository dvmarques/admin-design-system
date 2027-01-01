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
			status = 'review';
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

export function evaluateInventory(lock, sbom, policy, today = new Date().toISOString().slice(0, 10)) {
	validatePolicy(policy);
	if (!validDate(today)) throw new Error('Data de avaliação inválida');
	if (
		lock?.lockfileVersion !== 3 ||
		!lock.packages ||
		!lock.packages[''] ||
		sbom?.bomFormat !== 'CycloneDX' ||
		!Array.isArray(sbom.components) ||
		sbom.metadata?.component?.version !== lock.packages[''].version ||
		sbom.metadata.component['bom-ref'] !==
			lock.packages[''].name + '@' + lock.packages[''].version
	) {
		throw new Error('Lockfile ou SBOM inválido/incompleto');
	}
	const components = new Map();
	for (const component of sbom.components) {
		const paths = component?.properties?.filter((p) => p.name === 'cdx:npm:package:path') ?? [];
		if (
			paths.length !== 1 ||
			typeof paths[0].value !== 'string' ||
			!paths[0].value ||
			typeof component.version !== 'string' ||
			components.has(paths[0].value)
		)
			throw new Error('Componente SBOM sem caminho/versão únicos');
		components.set(paths[0].value, component);
	}
	const inventory = [];
	const workspacePaths = [];
	for (const [path, entry] of Object.entries(lock.packages)) {
		if (!path || entry.link) continue;
		const component = components.get(path);
		if (!component || component.version !== entry.version)
			throw new Error('SBOM não cobre caminho/versão do lockfile: ' + path);
		components.delete(path);
		if (!path.includes('node_modules/')) {
			workspacePaths.push(path);
			continue;
		}
		const name = entry.name ?? path.slice(path.lastIndexOf('node_modules/') + 13);
		if (!name || typeof entry.version !== 'string' || !entry.version)
			throw new Error('Dependência inválida no lockfile: ' + path);
		const license = typeof entry.license === 'string' ? entry.license : null;
		const scope = entry.dev === true ? 'development' : 'runtime-or-unknown';
		const sbomLicenses = (Array.isArray(component.licenses) ? component.licenses : []).map(
			(item) => item?.expression ?? item?.license?.id ?? item?.license?.name ?? null,
		);
		const evaluation = evaluateExpression(license, policy.allowed);
		const metadataMatches =
			license !== null && sbomLicenses.length === 1 && sbomLicenses[0] === license;
		const status = metadataMatches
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
			license,
			sbomLicenses,
			metadataMatches,
			selected: evaluation.selected ?? null,
			status: exception ? 'excepted' : status,
			exception: exception || null,
		});
	}
	if (components.size || inventory.length === 0)
		throw new Error('Inventário vazio ou SBOM com componentes fora do lockfile');
	inventory.sort((a, b) => a.path.localeCompare(b.path));
	const counts = { allowed: 0, review: 0, restricted: 0, excepted: 0 };
	for (const item of inventory) counts[item.status]++;
	return {
		workspacePaths: workspacePaths.sort(),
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
	writeFileSync(output, JSON.stringify({ schemaVersion: 1, status: 'technical-error' }, null, 2) + '\n');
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
	const message =
		'Licenças (' + report.mode + '): ' + JSON.stringify(report.counts) +
		'; pendências: ' + report.blockers;
	console.log(message);
	if (process.env.GITHUB_STEP_SUMMARY)
		appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### Licenças de terceiros\n\n' + message + '\n');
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
