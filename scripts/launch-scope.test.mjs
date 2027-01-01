import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {configurationErrors} from './production-command.mjs';

const guide = {
  NEXT_PUBLIC_LAUNCH_SCOPE:'guide', NEXT_PUBLIC_DATA_MODE:'live', HOSTING_PROVIDER:'cloudflare',
  NEXT_PUBLIC_SITE_URL:'https://guide.example.net',
  NEXT_PUBLIC_MAP_STYLE_URL:'https://tiles.openfreemap.org/styles/liberty',
};
const dropped = ['missing:SUPABASE_URL', 'missing:SUPABASE_SERVICE_ROLE_KEY', 'missing:NEXT_PUBLIC_API_URL',
  'missing:NEXT_PUBLIC_SUPABASE_URL', 'missing:NEXT_PUBLIC_SUPABASE_ANON_KEY', 'missing:ALLOWED_ORIGINS',
  'missing:RATE_LIMIT_SALT', 'missing:GEOAPIFY_API_KEY', 'GEOAPIFY_RIGHTS_CONFIRMED=true',
  'missing:NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'missing:TURNSTILE_SECRET_KEY', 'missing:TURNSTILE_HOSTNAMES',
  'missing:INQUIRY_CONSENT_MODE', 'missing:CONTACT_DELIVERY_ENABLED', 'missing:CONTACT_WORKER_SECRET',
  'assignment_delivery_unavailable'];

test('guide scope needs only the site address and the map style', () => {
  assert.deepEqual(configurationErrors(guide), []);
});
test('full scope, and an unset or empty scope, still block on every check that guide drops', () => {
  for (const scope of ['full', undefined, '']) {
    const errors = configurationErrors({...guide, NEXT_PUBLIC_LAUNCH_SCOPE:scope});
    for (const key of dropped) assert(errors.includes(key), `${scope}: ${key}`);
    assert(!errors.includes('invalid_launch_scope'));
  }
});
test('any other scope value blocks the launch and keeps every full check', () => {
  for (const scope of ['Guide', 'guides', ' ', ' guide', 'guide ', 'full ', 'links']) {
    const errors = configurationErrors({...guide, NEXT_PUBLIC_LAUNCH_SCOPE:scope});
    for (const key of ['invalid_launch_scope', ...dropped]) assert(errors.includes(key), `${JSON.stringify(scope)}: ${key}`);
  }
});
test('guide scope still blocks an unsafe address, map, mode, host or browser key', () => {
  const blocked = (change, expected, target = false) =>
    assert(configurationErrors({...guide, ...change}, target).includes(expected), expected);
  blocked({NEXT_PUBLIC_SITE_URL:''}, 'missing:NEXT_PUBLIC_SITE_URL');
  for (const url of ['http://guide.example.net', 'https://localhost', 'https://guide.example.com'])
    blocked({NEXT_PUBLIC_SITE_URL:url}, 'https:NEXT_PUBLIC_SITE_URL');
  blocked({NEXT_PUBLIC_SITE_URL:'https://guide.example.net/phuket'}, 'invalid_site_or_api_origin');
  // The guide map has no ArcGIS layer, so an ArcGIS key is not a map configuration here.
  blocked({NEXT_PUBLIC_MAP_STYLE_URL:'', NEXT_PUBLIC_ARCGIS_API_KEY:'synthetic'}, 'production_map_configuration');
  blocked({NEXT_PUBLIC_MAP_STYLE_URL:'http://tiles.example.net/style.json'}, 'https:NEXT_PUBLIC_MAP_STYLE_URL');
  blocked({NEXT_PUBLIC_DATA_MODE:'preview'}, 'NEXT_PUBLIC_DATA_MODE=live');
  blocked({HOSTING_PROVIDER:'vercel'}, 'hosting_provider_target_mismatch', 'cloudflare');
  blocked({}, 'missing:CLOUDFLARE_ACCOUNT_ID', 'cloudflare');
  blocked({NEXT_PUBLIC_SUPABASE_ANON_KEY:'sb_secret_synthetic'}, 'public_key_is_not_publishable');
});

const words = 'Synthetic text. '.repeat(10);
const legal = {approved:true, privacy:{en:words, th:words}, terms:{en:words, th:words}};
const flags = ['domainVerified', 'legalApproved', 'integrationVerified', 'uatApproved', 'rightsApproved', 'backupRestoreVerified',
  'freeTierConfirmed', 'hostingPlanVerified', 'commercialHostingAllowed', 'hostingUsageVerified'];
const approvals = proof => JSON.stringify({...Object.fromEntries(flags.map(key => [key, true])), hostingProvider:'cloudflare',
  hostingPlan:'free', monthlyBuildCount:1, backupDailyBytes:1, hostingUsageEvidence:'synthetic usage record',
  hostingUsageObservedAt:new Date(Date.now() - 60000).toISOString(), ...proof});
function runGate({settings = {}, proof = {}, copy = legal} = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'thaimora-gate-'));
  try {
    writeFileSync(join(folder, 'evidence.json'), approvals(proof));
    writeFileSync(join(folder, 'legal.json'), JSON.stringify(copy));
    return spawnSync(process.execPath, [resolve('scripts/production-gate.mjs'), '--production', join(folder, 'evidence.json')], {
      encoding:'utf8', timeout:20000,
      env:{PATH:process.env.PATH, SystemRoot:process.env.SystemRoot, ...guide, THAIMORA_LEGAL_PATH:join(folder, 'legal.json'), ...settings},
    });
  } finally { rmSync(folder, {recursive:true, force:true}); }
}
test('the real gate passes the guide without listings and blocks the same input in full scope', () => {
  const result = runGate();
  assert.equal(result.status, 0, result.stderr);
  for (const scope of ['full', '', 'guide ']) {
    const full = runGate({settings:{NEXT_PUBLIC_LAUNCH_SCOPE:scope}});
    assert.equal(full.status, 1);
    for (const key of ['THAIMORA_SNAPSHOT_PATH', 'server database credentials', 'NEXT_PUBLIC_API_URL']) assert(full.stderr.includes(key), key);
  }
  assert.match(runGate({settings:{NEXT_PUBLIC_LAUNCH_SCOPE:'guide '}}).stderr, /invalid_launch_scope/);
});
test('the guide gate keeps every approval, the legal text, the host and the map', () => {
  for (const key of flags.slice(0, 7)) {
    const result = runGate({proof:{[key]:false}});
    assert.equal(result.status, 1, key);
    assert(result.stderr.includes(key), key);
  }
  assert.match(runGate({proof:{commercialHostingAllowed:false}}).stderr, /commercial_hosting_not_verified/);
  assert.match(runGate({proof:{hostingProvider:'vercel', hostingPlan:'pro', observedMonthlyDeploymentCount:1}}).stderr, /hosting_provider_mismatch/);
  assert.match(runGate({copy:{...legal, approved:false}}).stderr, /approved_bilingual_legal_copy/);
  assert.match(runGate({copy:{...legal, terms:{en:words}}}).stderr, /approved_bilingual_legal_copy/);
  assert.match(runGate({settings:{NEXT_PUBLIC_MAP_STYLE_URL:''}}).stderr, /production_map_configuration/);
});

const pages = ['index', 'explore/index', 'guide/index', 'privacy/index', 'terms/index'];
function runLaunch({files = {}, proof = {}, scope = 'guide'} = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'thaimora-launch-'));
  const write = (name, text) => { mkdirSync(dirname(join(folder, name)), {recursive:true}); writeFileSync(join(folder, name), text); };
  try {
    for (const page of pages) for (const prefix of ['', 'th/']) write(`out/${prefix}${page}.html`, '<html><body>Phuket</body></html>');
    for (const name of ['404.html', 'robots.txt']) write('out/' + name, 'ok');
    write('out/sitemap.xml', `<loc>${guide.NEXT_PUBLIC_SITE_URL}/</loc>`);
    write('out/_headers', "/*\n  Content-Security-Policy: default-src 'self'\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex, nofollow\n");
    for (const [name, text] of Object.entries(files)) {
      if (text === null) rmSync(join(folder, 'out', name));
      else write('out/' + name, text);
    }
    write('evidence.json', approvals(proof));
    return spawnSync(process.execPath, ['--import', pathToFileURL(resolve('node_modules/tsx/dist/loader.mjs')).href, resolve('scripts/launch-gate.ts'), 'evidence.json'], {
      cwd:folder, encoding:'utf8', timeout:30000,
      env:{PATH:process.env.PATH, SystemRoot:process.env.SystemRoot, TEMP:tmpdir(), ...guide, NEXT_PUBLIC_LAUNCH_SCOPE:scope},
    });
  } finally { rmSync(folder, {recursive:true, force:true}); }
}
test('the post-build gate passes guide output without a database and keeps full scope blocked', () => {
  const result = runLaunch();
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.equal(runLaunch({scope:'full'}).status, 1);
  assert.match(runLaunch({scope:'guide '}).stderr, /invalid_launch_scope/);
});
test('the post-build gate blocks listing pages, missing pages, sample data and missing headers', () => {
  for (const [change, expected] of [
    [{files:{'property/villa/index.html':'<html></html>'}}, /unexpected_page:property/],
    [{files:{'th/broker/index.html':'<html></html>'}}, /unexpected_page:th\/broker/],
    [{files:{'privacy/index.html':null}}, /missing_page:privacy/],
    [{files:{'index.html':'<html><body>Sample listing</body></html>'}}, /fixtures/],
    [{files:{'_next/a.js':'x="10000000-0000-4000-8000-000000000001"'}}, /fixtures/],
    [{files:{'_headers':null}}, /missing_security_headers/],
    [{proof:{uatApproved:false}}, /uatApproved/],
    [{proof:{backupDailyBytes:null}}, /backup_budget/],
  ]) {
    const result = runLaunch(change);
    assert.equal(result.status, 1, String(expected));
    assert.match(result.stderr, expected);
  }
});

test('live exports get security headers that allow only the configured map', () => {
  const headers = settings => {
    const folder = mkdtempSync(join(tmpdir(), 'thaimora-headers-'));
    try {
      mkdirSync(join(folder, 'out'), {recursive:true});
      writeFileSync(join(folder, 'out/index.html'), '<html lang="en"></html>');
      const result = spawnSync(process.execPath, [resolve('scripts/fix-export-locale.mjs')], {cwd:folder, encoding:'utf8',
        env:{PATH:process.env.PATH, SystemRoot:process.env.SystemRoot, ...guide, ...settings}});
      assert.equal(result.status, 0, result.stderr);
      return readFileSync(join(folder, 'out/_headers'), 'utf8');
    } finally { rmSync(folder, {recursive:true, force:true}); }
  };
  const live = headers({});
  for (const line of ['X-Content-Type-Options: nosniff', 'X-Frame-Options: DENY', 'Strict-Transport-Security: max-age=31536000', "frame-ancestors 'none'", "connect-src 'self' https://tiles.openfreemap.org;"])
    assert(live.includes(line), line);
  assert.doesNotMatch(live, /googletagmanager|challenges\.cloudflare|connect-src[^;]* https:;/);
  assert.match(live, /https:\/\/:project\.pages\.dev\/\*\n {2}X-Robots-Tag: noindex/);
  assert.doesNotMatch(live.split('\nhttps://')[0], /X-Robots-Tag/);
  assert.doesNotMatch(headers({NEXT_PUBLIC_SITE_URL:'https://phuketlens-site.pages.dev'}), /\/\/:project\.pages\.dev/);
  assert.match(headers({NEXT_PUBLIC_LAUNCH_SCOPE:'full'}), /challenges\.cloudflare\.com/);
  assert.equal(headers({NEXT_PUBLIC_DATA_MODE:'preview'}), '/*\n  X-Robots-Tag: noindex, nofollow\n');
});
test('the export keeps page data for nested Thai pages under the name the browser asks for', () => {
  const folder = mkdtempSync(join(tmpdir(), 'thaimora-flat-'));
  try {
    mkdirSync(join(folder, 'out/th/privacy/__next.th/privacy'), {recursive:true});
    writeFileSync(join(folder, 'out/th/privacy/__next.th/privacy/__PAGE__.txt'), 'page');
    writeFileSync(join(folder, 'out/th/privacy/__next.th/__PAGE__.txt'), 'page');
    const result = spawnSync(process.execPath, [resolve('scripts/fix-export-locale.mjs')], {cwd:folder, encoding:'utf8',
      env:{PATH:process.env.PATH, SystemRoot:process.env.SystemRoot, ...guide}});
    assert.equal(result.status, 0, result.stderr);
    for (const name of ['__next.th.privacy.__PAGE__.txt', '__next.th.__PAGE__.txt'])
      assert(existsSync(join(folder, 'out/th/privacy', name)), name);
  } finally { rmSync(folder, {recursive:true, force:true}); }
});
