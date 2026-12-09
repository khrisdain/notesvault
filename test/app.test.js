const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');

async function withServer(fn) {
  const server = createApp().listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await fn(base); } finally { server.close(); }
}

test('health returns ok', () => withServer(async (base) => {
  const res = await fetch(`${base}/health`);
  assert.deepStrictEqual(await res.json(), { status: 'ok' });
}));

test('lists support notes only', () => withServer(async (base) => {
  const rows = await (await fetch(`${base}/notes?team=support`)).json();
  assert.strictEqual(rows.length, 2);
}));

test('search finds a support note by title', () => withServer(async (base) => {
  const rows = await (await fetch(`${base}/notes/search?q=Refund`)).json();
  assert.strictEqual(rows[0].title, 'Refund policy');
}));

test('serves a help document', () => withServer(async (base) => {
  const res = await fetch(`${base}/docs?name=getting-started.txt`);
  assert.match(await res.text(), /Getting started/);
}));
