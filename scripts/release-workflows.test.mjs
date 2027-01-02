import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';

const [ci, release] = await Promise.all([
	fs.readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8'),
	fs.readFile(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8'),
]);
const [developPolicy, releaseGithub] = await Promise.all([
	fs.readFile(new URL('./develop-policy.mjs', import.meta.url), 'utf8'),
	fs.readFile(new URL('./release-github.mjs', import.meta.url), 'utf8'),
]);
const publishRelease = await fs.readFile(
	new URL('../.github/scripts/publish-release.mjs', import.meta.url),
	'utf8',
);
const prepareRelease = await fs.readFile(new URL('./prepare-release.mjs', import.meta.url), 'utf8');
const validateRelease = await fs.readFile(
	new URL('./validate-release.mjs', import.meta.url),
	'utf8',
);
const changelogReview = await fs.readFile(
	new URL('./release-changelog.mjs', import.meta.url),
	'utf8',
);
const preparation = await fs.readFile(
	new URL('../.github/workflows/release-prepare.yml', import.meta.url),
	'utf8',
);

test('fechamento exige revisão editorial aprovada e não inclui marcador nas notas', () => {
	assert.match(prepareRelease, /validateChangelogReview\(changelog, target, 'ongoing'\)/);
	assert.match(validateRelease, /validateChangelogReview\(changelog, version, 'closed'\)/);
	assert.match(changelogReview, /branch !== 'release\/' \+ version/);
	assert.match(changelogReview, /reviewDigest\(cleaned\)/);
	assert.match(changelogReview, /editorialWarnings/);
});

test('publication workflow is manually dispatched only from approved master merge and serialized', () => {
	assert.match(release, /workflow_dispatch:/);
	assert.match(release, /group: release-publication/);
	assert.match(release, /queue: max/);
	assert.doesNotMatch(release, /cancel-in-progress:\s*true/);
	assert.match(release, /GITHUB_REF" == "refs\/heads\/master/);
	assert.match(release, /release-publication-ref\.mjs/);
	assert.match(release, /"\$GITHUB_REF" "\$GITHUB_SHA" "\$RELEASE_SHA"/);
	assert.match(release, /ref: \$\{\{ steps\.resolve\.outputs\.checked_develop_sha \}\}/);
	assert.match(
		release,
		/TRUSTED_DEVELOP_SHA: \$\{\{ needs\.resolve-validate\.outputs\.develop_sha \}\}/g,
	);
	assert.match(release, /git fetch origin develop --no-tags/g);
});

test('publicação npm usa só SHA e ref imutáveis do run e o SHA aprovado do gate', () => {
	const publishNpm = release.slice(
		release.indexOf('  publish-npm:'),
		release.indexOf('  verify-registry:'),
	);
	assert.match(
		publishNpm,
		/RELEASE_SHA: \$\{\{ needs\.resolve-validate\.outputs\.release_sha \}\}/,
	);
	assert.match(publishNpm, /ref: \$\{\{ github\.sha \}\}/);
	assert.doesNotMatch(publishNpm, /ref: (master|develop|\$\{\{ github\.ref)/);
	assert.match(publishNpm, /npm-publication\.mjs publish "\$VERSION" "\$RELEASE_SHA"/);
	// fetch-npm e publish-npm repetem o mesmo artifact ID e a mesma verificação de origem.
	assert.equal(
		release.match(/release-artifact\.mjs fetch "\$VERSION" "\$RELEASE_SHA" "\$ARTIFACT_ID"/g)
			?.length,
		2,
	);
});

test('publication separates read-only validation from privileged publication', () => {
	assert.match(release, /resolve-validate:[\s\S]*?permissions:[\s\S]*?contents: read/);
	assert.match(release, /publish-github:[\s\S]*?permissions:[\s\S]*?contents: write/);
	assert.match(release, /publish-github:[\s\S]*?publish-release\.mjs/);
	assert.doesNotMatch(release, /publish-github:[\s\S]*?npm run release:/);
});

test('registry smoke retries install only in registry mode', async () => {
	const script = await fs.readFile('scripts/verify-public-tarballs.mjs', 'utf8');
	assert.match(script, /registryVersion \? REGISTRY_RETRY_ATTEMPTS : 1/);
	assert.match(script, /audit', 'signatures'/);
});

test('registry smoke applies React 19 peers only from the first post-change release', async () => {
	const { REACT_19_PEER_FROM_VERSION, expectedReactPeerRange } =
		await import('./verify-public-tarballs.mjs');
	assert.equal(REACT_19_PEER_FROM_VERSION, '0.1.6');
	assert.equal(expectedReactPeerRange('tokens', '0.1.5'), undefined);
	assert.equal(expectedReactPeerRange('components', undefined), '^19.0.0');
	assert.equal(expectedReactPeerRange('components', '0.1.5'), '>=18.2.0');
	assert.equal(expectedReactPeerRange('admin', '0.1.5'), '>=18.2.0');
	assert.equal(expectedReactPeerRange('highlighted-code', '0.1.6'), '^19.0.0');
	assert.equal(expectedReactPeerRange('components', '0.1.10'), '^19.0.0');
	assert.throws(() => expectedReactPeerRange('components', '0.1.10-rc.1'), /Versão inválida/);
});

test('npm publication is OIDC-only, sequential and precedes GitHub tags', () => {
	assert.match(preparation, /prepare-npm:[\s\S]*?verify:distribution/);
	assert.match(preparation, /prepare-npm:[\s\S]*?release-artifact\.mjs plan/);
	assert.match(release, /publish-npm:[\s\S]*?id-token: write/);
	assert.match(release, /publish-npm:[\s\S]*?npm-publication\.mjs publish/);
	assert.match(release, /verify-registry:[\s\S]*?PUBLIC_REGISTRY_VERSION/);
	assert.match(release, /verify-registry:[\s\S]*?verify:distribution/);
	assert.match(release, /publish-github:[\s\S]*?needs: \[resolve-validate, verify-registry\]/);
	const npmJob = release.split('  publish-npm:')[1].split('  publish-github:')[0];
	assert.doesNotMatch(npmJob, /contents: write/);
	assert.doesNotMatch(release, /cancel-in-progress: true/);
});

test('preparação não publica e publicação exige ID sem reconstruir tarballs', () => {
	assert.doesNotMatch(
		preparation,
		/id-token: write|contents: write|npm-publication\.mjs publish|publish-release\.mjs/,
	);
	assert.match(preparation, /retention-days: 90/);
	assert.match(preparation, /overwrite: false/);
	assert.match(release, /artifact_id:[\s\S]*?required: true/);
	assert.match(release, /fetch-npm:[\s\S]*?actions: read/);
	assert.match(release, /release-artifact\.mjs fetch/g);
	assert.doesNotMatch(
		release,
		/npm-publication\.mjs plan|npm run build|npm pack|PUBLIC_PACK_DIR:.*source/,
	);
	assert.match(release, /needs: \[resolve-validate, fetch-npm\]/);
});

test('CI keeps checks visible while draft PR jobs are skipped and Ready reruns them', () => {
	assert.match(ci, /ready_for_review/);
	assert.match(
		ci,
		/github\.event_name != 'pull_request' \|\| github\.event\.pull_request\.draft == false/,
	);
	assert.match(ci, /develop-policy:[\s\S]*?github\.base_ref == 'develop'[\s\S]*?draft == false/);
	assert.match(ci, /release-check:[\s\S]*?github\.base_ref == 'master'[\s\S]*?draft == false/);
	assert.match(ci, /push:[\s\S]*?develop[\s\S]*?master/);
});

test('release check rejects invalid PR origins and release deltas', () => {
	assert.match(ci, /GITHUB_HEAD_REF.*release/);
	assert.match(ci, /head\.repo\.full_name.*GITHUB_REPOSITORY/);
	assert.match(ci, /Validar delta exclusivo da release/);
	assert.match(ci, /CHANGELOG\\\.md\|package\\\.json\|package-lock\\\.json/);
});

test('develop policy distinguishes normal PRs from same-repository back-merges', () => {
	assert.match(developPolicy, /PR comum não pode alterar a versão coordenada/);
	assert.match(developPolicy, /PR comum não pode alterar o heading Em andamento/);
	assert.match(developPolicy, /Back-merge altera arquivos não permitidos/);
	assert.match(developPolicy, /pr\.head\?\.repo\?\.full_name === repo/);
	assert.match(developPolicy, /Bloco fechado .* diverge do commit exato liberado/);
});

test('develop policy preserves closed history and reconciles the exact release block', () => {
	assert.match(developPolicy, /Conjunto de versões fechadas divergente/);
	assert.match(developPolicy, /Bloco fechado \$\{closed\.version\} removido/);
	assert.match(developPolicy, /Bloco fechado \$\{closed\.version\} alterado/);
	assert.match(developPolicy, /allowAddedVersion: version/);
	assert.match(
		developPolicy,
		/contents\/CHANGELOG\.md\?ref=\$\{encodeURIComponent\(releaseSha\)\}/,
	);
	assert.match(developPolicy, /headVersion !== version/);
});

test('remote release validation resolves only one matching merged PR', () => {
	assert.match(releaseGithub, /candidates\.length !== 1/);
	assert.match(releaseGithub, /head\?\.repo\?\.full_name === repo/);
	assert.match(releaseGithub, /target-absent/);
	assert.match(releaseGithub, /bootstrap-remote/);
});

test('publication rejects incompatible tags and divergent existing releases before writes', () => {
	assert.match(
		publishRelease,
		/tag\.exists && \(!tag\.annotated \|\| tag\.commit !== releaseSha\)/,
	);
	assert.match(publishRelease, /Tag v\$\{target\} é lightweight ou aponta para outro commit/);
	assert.match(publishRelease, /GitHub Release v\$\{target\} existente está divergente/);
	assert.match(publishRelease, /if \(currentState\.release\)[\s\S]*?process\.exit\(0\)/);
	assert.match(publishRelease, /await api\('\/git\/tags'/);
	assert.match(publishRelease, /await api\('\/releases'/);
});

test('publication recovers a valid tag by creating only the missing release', () => {
	assert.match(publishRelease, /let tag = currentState\.tag/);
	assert.match(publishRelease, /if \(!tag\.exists\) \{/);
	assert.match(publishRelease, /await api\('\/git\/tags'/);
	assert.match(publishRelease, /await api\('\/releases'/);
	assert.match(publishRelease, /if \(!tag\.annotated \|\| tag\.commit !== releaseSha\)/);
});

test('publication revalidates read-only evidence and mutable state before writes', () => {
	assert.match(
		publishRelease,
		/import \{ extractReleaseNotes, releaseNotesSha \} from '\.\.\/\.\.\/scripts\/release-utils\.mjs'/,
	);
	assert.match(publishRelease, /extractReleaseNotes\(releaseChangelog, version\)/);
	assert.match(publishRelease, /extractReleaseNotes\(developChangelog, version\)/);
	assert.match(publishRelease, /extractReleaseNotes\(changelog, target\)/);
	assert.match(publishRelease, /releaseNotesSha\(releaseChangelog, version\)/);
	assert.match(publishRelease, /parseChangelog\(changelog\);\s*const notes = extractReleaseNotes/);
	assert.match(publishRelease, /parseChangelog\(developChangelog\);/);
	assert.doesNotMatch(publishRelease, /function releaseBlock/);
	assert.match(publishRelease, /Commit rederivado diverge do job read-only/);
	assert.match(publishRelease, /Back-merge rederivado diverge do job read-only/);
	assert.match(publishRelease, /Notas rederivadas divergem da evidência read-only/);
	assert.match(publishRelease, /develop mudou durante a publicação/);
	assert.match(publishRelease, /PR\/commit de release ou back-merge mudou durante a publicação/);
	assert.match(publishRelease, /const currentState = await validateTargetArtifacts/);
});

test('publication validates the resolved predecessor before and immediately before writes', () => {
	assert.match(publishRelease, /async function validatePublished/);
	assert.match(publishRelease, /Release anterior \$\{target\} inconsistente/);
	assert.match(publishRelease, /Metadados da release anterior \$\{target\} divergentes/);
	assert.match(
		publishRelease,
		/if \(predecessor\) await validatePublished\(predecessor\);[\s\S]*?await validateTargetArtifacts/,
	);
	assert.match(
		publishRelease,
		/if \(predecessor\) await validatePublished\(predecessor\);[\s\S]*?const currentState/,
	);
});

test('publication resolves merged commits and CI requires an up-to-date base', () => {
	assert.match(publishRelease, /merge_commit_sha/);
	assert.match(publishRelease, /assertAncestor\(releaseSha, initialMasterSha/);
	assert.match(publishRelease, /assertAncestor\(backmergeSha, initialDevelopSha/);
	assert.match(ci, /pull_request:/);
});

test('release validation rejects pre-existing target artifacts and incompatible bootstrap history', () => {
	assert.match(releaseGithub, /command === 'target-absent'/);
	assert.match(releaseGithub, /state\.tag\.exists \|\| state\.release/);
	assert.match(releaseGithub, /command === 'bootstrap-remote'/);
	assert.match(releaseGithub, /Bootstrap incompatível com histórico remoto/);
	assert.match(releaseGithub, /releaseTags\.length \|\| releaseNames\.length/);
});

test('release preparation validates its guards before staging and restores on apply failure', () => {
	assert.match(prepareRelease, /branch !== `release\/\$\{target\}`/);
	assert.match(prepareRelease, /Working tree deve estar limpa antes da preparação/);
	assert.match(prepareRelease, /await fs\.mkdtemp/);
	assert.match(prepareRelease, /const backups = new Map/);
	assert.match(prepareRelease, /await fs\.writeFile\(path\.join\(root, relative\), content\)/);
	assert.match(prepareRelease, /await fs\.rm\(tempRoot/);
});

test('release preparation checks and uses the same npm CLI on all platforms', () => {
	assert.match(prepareRelease, /process\.env\.npm_execpath/);
	assert.match(prepareRelease, /npmCli \? process\.execPath : 'npm'/);
	assert.match(prepareRelease, /npmCli \? \[npmCli, \.\.\.argumentsList\] : argumentsList/);
	assert.match(prepareRelease, /runNpm\(\['--version'\]/);
	assert.match(prepareRelease, /assertSupportedReleaseNpm\(npmVersion\)/);
	assert.ok(
		prepareRelease.indexOf('assertSupportedReleaseNpm(npmVersion)') <
			prepareRelease.indexOf('await fs.mkdtemp'),
	);
	assert.doesNotMatch(prepareRelease, /PINNED_NPM/);
});

test('release preparation regenerates only the lockfile with isolated offline npm', () => {
	assert.match(prepareRelease, /--package-lock-only/);
	assert.match(prepareRelease, /--offline/);
	assert.match(prepareRelease, /--ignore-scripts/);
	assert.match(prepareRelease, /--no-audit/);
	assert.match(prepareRelease, /--no-fund/);
	assert.match(prepareRelease, /isolatedNpmConfig/);
});

test('back-merge permits only release files and validates all current workspaces', () => {
	assert.match(developPolicy, /changed\.filter\(\(file\) => !isAllowedReleaseFile\(file\)\)/);
	assert.match(developPolicy, /discoverManifests/);
	assert.match(developPolicy, /validateCoordinatedManifests\(manifests\)/);
	assert.match(developPolicy, /assertClosedBlocksPreserved\(\{ allowAddedVersion: version \}\)/);
});

test('verify:types constrói os pacotes antes de attw/publint (checkout limpo, sem dist)', async () => {
	const pkg = JSON.parse(await fs.readFile(new URL('../package.json', import.meta.url), 'utf8'));
	const verifyTypes = pkg.scripts['verify:types'];
	for (const name of ['tokens', 'components', 'highlighted-code', 'admin']) {
		const build = `npm run build --workspace @dvmarques/admin-ds-${name}`;
		assert.ok(verifyTypes.includes(build), `verify:types sem build de ${name}`);
		assert.ok(
			verifyTypes.indexOf(build) < verifyTypes.indexOf('attw '),
			`build de ${name} deve vir antes do attw/publint`,
		);
	}
});
