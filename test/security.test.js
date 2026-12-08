import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHandler, publicPath } from '../scripts/server-handler.js';
import { deploymentHeaders, metaPolicy } from '../scripts/security-headers.js';
import { loadState } from '../src/storage.js';
import { loadProfile } from '../src/profile.js';

async function request(url, method = 'GET', host = '127.0.0.1:4173') {
  const result = { headers: {} };
  const res = {
    setHeader: (name, value) => { result.headers[name] = value; },
    writeHead: (status, headers) => { result.status = status; Object.assign(result.headers, headers); },
    end: body => { result.body = body; }
  };
  await createHandler('.').call(null, { url, method, headers: { host } }, res);
  return result;
}

test('server rejects traversal, private files, alternate streams, and malformed encodings', async () => {
  for (const path of ['/../package.json', '/src/../../package.json', '/%2e%2e/package.json', '/src%5c..%5cpackage.json', '/src/app.js:secret', '/src/.env', '/.git/config', '/review/ShipDice-review.zip', '/scripts/serve.js', '/%00', '/%ZZ']) {
    assert.equal((await request(path)).status, 404, path);
  }
  assert.equal(publicPath('/src/app.js?version=1'), 'src/app.js');
});

test('server restricts methods and host names and sends security headers on errors', async () => {
  assert.equal((await request('/', 'POST')).status, 405);
  assert.equal((await request('/', 'GET', 'attacker.example')).status, 403);
  const missing = await request('/missing');
  assert.equal(missing.headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(missing.headers['X-Frame-Options'], 'DENY');
});

test('public assets load with correct types while HEAD returns no body', async () => {
  const index = await request('/');
  assert.equal(index.status, 200);
  assert.match(index.headers['Content-Type'], /^text\/html/);
  assert.match(index.headers['Content-Security-Policy'], /frame-ancestors 'none'/);
  const head = await request('/src/app.js', 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(head.body, undefined);
  assert.equal((await request('/assets/logo.svg')).status, 200);
});

test('hosting configurations preserve the enforced policy and HTML fallback', async () => {
  const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
  const headers = Object.fromEntries(vercel.headers[0].headers.map(({ key, value }) => [key, value]));
  assert.deepEqual(headers, deploymentHeaders);
  const netlify = await readFile('_headers', 'utf8');
  for (const [key, value] of Object.entries(deploymentHeaders)) assert.ok(netlify.includes(`${key}: ${value}`));
  const html = await readFile('index.html', 'utf8');
  assert.ok(html.includes(`content="${metaPolicy}"`));
  assert.doesNotMatch(headers['Content-Security-Policy'], /unsafe-inline|unsafe-eval|https?:/);
});

test('oversized local storage is discarded and malicious-looking names remain plain data', () => {
  const oversized = { getItem: () => 'x'.repeat(300_000) };
  assert.deepEqual(loadState(oversized, new Set()), { saved: [], history: [] });
  assert.equal(loadProfile(oversized), null);
  const name = '<img src=x onerror=alert(1)>';
  const storage = { getItem: () => JSON.stringify({ name, level: 'any', goal: 'portfolio' }) };
  assert.equal(loadProfile(storage).name, name);
});
