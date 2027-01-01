import assert from 'node:assert/strict';
import test from 'node:test';
import {
	evaluateExpression,
	evaluateInventory,
	exitFor,
	validatePolicy,
} from './license-audit.mjs';

const policy = { schemaVersion: 1, allowed: ['MIT', 'Apache-2.0'], exceptions: [] };
const today = '2027-01-01';
const lock = {
	lockfileVersion: 3,
	packages: {
		'': { name: 'fixture', version: '1.0.0' },
		'packages/example': { name: 'example', version: '1.0.0' },
		'node_modules/example': { link: true, resolved: 'packages/example' },
		'node_modules/a': { version: '1.0.0', license: 'MIT' },
		'node_modules/b': { version: '2.0.0', license: 'GPL-3.0-only', dev: true },
		'node_modules/c': { version: '1.0.0', optional: true, peer: true },
	},
};
function bomFor(input) {
	const components = new Map();
	for (const [path, entry] of Object.entries(input.packages)) {
		if (!path || entry.link) continue;
		const name = entry.name ?? path.slice(path.lastIndexOf('node_modules/') + 13);
		const id = name + '@' + entry.version;
		if (components.has(id)) continue;
		components.set(id, {
			'bom-ref': id,
			name,
			version: entry.version,
			properties: [],
			licenses: entry.license ? [{ expression: entry.license }] : [],
		});
	}
	return {
		bomFormat: 'CycloneDX',
		metadata: { component: { 'bom-ref': 'fixture@1.0.0', name: 'checkout', version: '1.0.0' } },
		components: [...components.values()],
	};
}

test('SPDX AND, OR, precedence, parentheses and WITH are conservative', () => {
	for (const [expression, expected] of [
		['MIT', 'allowed'],
		['MIT OR GPL-3.0-only', 'allowed'],
		['MIT AND GPL-3.0-only', 'restricted'],
		['MIT AND (Apache-2.0 OR GPL-3.0-only)', 'allowed'],
		['MIT OR (GPL-3.0-only AND )', 'review'],
		['MIT WITH Classpath-exception-2.0', 'review'],
		['GPL-2.0-only WITH Classpath-exception-2.0', 'restricted'],
		['GPL-3.0-only WITH Classpath-exception-2.0', 'restricted'],
		['MIT / GPL-3.0-only', 'review'],
		['MPL-2.0', 'review'],
		[null, 'review'],
	]) {
		assert.equal(evaluateExpression(expression, policy.allowed).status, expected, expression);
	}
});

test('inventory preserves workspaces, unknowns, development and optional peers', () => {
	const report = evaluateInventory(lock, bomFor(lock), policy, today);
	assert.deepEqual(report.counts, { allowed: 1, review: 1, restricted: 1, excepted: 0 });
	assert.deepEqual(report.workspacePaths, ['packages/example']);
	assert.equal(report.inventory[1].scope, 'development');
	assert.equal(report.inventory[2].optional, true);
	assert.equal(report.inventory[2].peer, true);
	assert.equal(exitFor(report, false), 0);
	assert.equal(exitFor(report, true), 1);
});

test('exceptions are specific and expire, with no wildcard or invalid date', () => {
	const exception = {
		path: 'node_modules/b',
		package: 'b',
		version: '2.0.0',
		scope: 'development',
		license: 'GPL-3.0-only',
		owner: 'maintainer',
		justification: 'Revisão específica de licença e escopo.',
		evidence: 'Issue de exemplo',
		reviewBy: '2027-01-02',
	};
	const accepted = { ...policy, exceptions: [exception] };
	assert.equal(evaluateInventory(lock, bomFor(lock), accepted, today).counts.excepted, 1);
	assert.equal(evaluateInventory(lock, bomFor(lock), accepted, '2027-01-03').counts.excepted, 0);
	assert.equal(
		evaluateInventory(
			lock,
			bomFor(lock),
			{ ...policy, exceptions: [{ ...exception, version: '9.0.0' }] },
			today,
		).counts.excepted,
		0,
	);
	assert.throws(() =>
		validatePolicy({ ...policy, exceptions: [{ ...exception, reviewBy: '2027-02-30' }] }),
	);
});

test('invalid inventory fails and license disagreement requires review', () => {
	const missing = bomFor(lock);
	missing.components.pop();
	assert.throws(() => evaluateInventory(lock, missing, policy, today));
	const mismatch = bomFor(lock);
	mismatch.components[1].version = '9.0.0';
	assert.throws(() => evaluateInventory(lock, mismatch, policy, today));
	assert.throws(() => evaluateInventory(lock, bomFor(lock), {}, today));
	const disagreement = bomFor(lock);
	disagreement.components[1].licenses = [{ license: { id: 'ISC' } }];
	assert.equal(evaluateInventory(lock, disagreement, policy, today).inventory[0].status, 'review');
});

test('correcting findings releases enforce mode', () => {
	const fixed = structuredClone(lock);
	fixed.packages['node_modules/b'].license = 'MIT';
	fixed.packages['node_modules/c'].license = 'Apache-2.0';
	assert.equal(exitFor(evaluateInventory(fixed, bomFor(fixed), policy, today), true), 0);
});

test('npm 11 groups identical versions but the lockfile preserves every path', () => {
	const repeated = structuredClone(lock);
	repeated.packages['node_modules/other/node_modules/a'] = {
		...repeated.packages['node_modules/a'],
		dev: true,
	};
	const report = evaluateInventory(repeated, bomFor(repeated), policy, today);
	const occurrences = report.inventory.filter((item) => item.package === 'a');
	assert.equal(occurrences.length, 2);
	assert.equal(report.coverage.sharedIdentities, 1);
	assert.equal(report.coverage.lockfileOccurrences, 5);
	assert.equal(report.coverage.sbomIdentities, 4);
	assert.deepEqual(
		occurrences.map((item) => item.scope),
		['runtime-or-unknown', 'development'],
	);
	assert.ok(occurrences.every((item) => item.status === 'allowed'));
});

test('same SBOM identity with different provenance requires review', () => {
	const repeated = structuredClone(lock);
	repeated.packages['node_modules/other/node_modules/a'] = {
		...repeated.packages['node_modules/a'],
		inBundle: true,
	};
	const report = evaluateInventory(repeated, bomFor(repeated), policy, today);
	const occurrences = report.inventory.filter((item) => item.package === 'a');
	assert.ok(occurrences.every((item) => item.status === 'review'));
	assert.ok(occurrences.every((item) => !item.provenanceMatches));
});

test('extra and duplicate SBOM identities fail closed', () => {
	const extra = bomFor(lock);
	extra.components.push({ 'bom-ref': 'unexpected@1.0.0', version: '1.0.0' });
	assert.throws(() => evaluateInventory(lock, extra, policy, today), /fora do lockfile/);
	const duplicate = bomFor(lock);
	duplicate.components.push({ ...duplicate.components[0] });
	assert.throws(() => evaluateInventory(lock, duplicate, policy, today), /duplicada/);
});
