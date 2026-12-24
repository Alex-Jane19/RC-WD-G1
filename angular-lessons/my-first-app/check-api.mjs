import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
const folder = mkdtempSync(join(tmpdir(), 'evergreen-test-'));
const server = spawn(process.execPath, ['server.mjs'], {
  env: { ...process.env, EVERGREEN_DATA: folder, PORT: '37652', HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const a = {},
  b = {};
async function api(actor, method, url, body, expected = 200) {
  const multipart = body instanceof FormData;
  const headers = { 'X-Evergreen': '1' };
  if (actor.cookie) headers.cookie = actor.cookie;
  if (actor.token) headers.authorization = 'Bearer ' + actor.token;
  if (!multipart) headers['Content-Type'] = 'application/json';
  const res = await fetch('http://127.0.0.1:37652/api/' + url, {
    method,
    headers,
    body: multipart ? body : JSON.stringify(body),
  });
  const data = await res.json();
  assert.equal(res.status, expected, url + ' ' + (data?.message ?? res.status));
  if (res.headers.has('set-cookie')) actor.cookie = res.headers.get('set-cookie').split(';')[0];
  if (data?.token) actor.token = data.token;
  return data;
}
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('API did not start');
    }),
  ]);
  assert.equal((await api({}, 'GET', 'posts')).filter((p) => p.blocks?.length).length, 6);
  const info = { name: 'Tester', email: 'a@example.org', password: 'sample-test-123' };
  assert.equal((await api({}, 'POST', 'email-availability', info)).available, true);
  assert.equal((await api(a, 'POST', 'signup', { ...info, role: 'admin' })).user.role, 'author');
  assert.equal(
    (await api({}, 'POST', 'email-availability', { email: info.email.toUpperCase() })).available,
    false,
  );
  await api({}, 'POST', 'signup', info, 409);
  await api(b, 'POST', 'signup', { ...info, email: 'b@example.org' });
  await api({}, 'POST', 'posts', {}, 401);
  const form = new FormData();
  form.set(
    'cover',
    new Blob([readFileSync('public/evergreen/art/post0.webp')], { type: 'image/webp' }),
    'test.webp',
  );
  const { imageUrl } = await api(a, 'POST', 'posts/upload-cover', form);
  const cover = await fetch('http://127.0.0.1:37652' + imageUrl);
  assert.equal(cover.status, 200);
  assert.equal(cover.headers.get('content-type'), 'image/webp');
  const data = {
    title: 'New post',
    category: 'Studio',
    excerpt: 'Short excerpt',
    content: 'Body for the article',
    imageUrl,
  };
  const post = await api(a, 'POST', 'posts', data);
  const path = 'posts/' + post.id;
  await api(b, 'PUT', path, data, 403);
  await api(b, 'DELETE', path, undefined, 403);
  await api(a, 'POST', path + '/like', {});
  assert.equal((await api(b, 'GET', path)).isLiked, false);
  assert.equal((await api(b, 'POST', path + '/like', {})).likesCount, 2);
  await api(a, 'DELETE', path);
  const old = { ...a };
  await api(a, 'PATCH', 'password', { current: info.password, password: 'another-example-456' });
  await api(old, 'POST', 'posts', data, 401);
  await api({}, 'POST', 'login', info, 401);
  await api(a, 'POST', 'refresh', {});
  const stale = { ...a };
  await api(a, 'POST', 'logout', {});
  await api(stale, 'POST', 'posts', data, 401);
  assert.equal(await api(stale, 'POST', 'refresh', {}), null);
  console.log('API integration checks passed.');
} finally {
  server.kill();
  if (server.exitCode === null) await once(server, 'exit');
  rmSync(folder, { force: true, recursive: true });
}
