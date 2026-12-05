import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchJsonWithRetry } from '../src/api.js';

const ok = body => ({ ok: true, status: 200, json: async () => body });
const fail = status => ({ ok: false, status, json: async () => ({}) });

function stubFetch(responses) {
  let i = 0;
  globalThis.fetch = async () => {
    const r = responses[Math.min(i++, responses.length - 1)];
    if (r instanceof Error) throw r;
    return r;
  };
  return () => i;
}

test('returns JSON on first success', async () => {
  const calls = stubFetch([ok({ a: 1 })]);
  assert.deepEqual(await fetchJsonWithRetry('x', { retries: 2 }), { a: 1 });
  assert.equal(calls(), 1);
});

test('retries 5xx then succeeds', async () => {
  const calls = stubFetch([fail(503), ok({ a: 2 })]);
  assert.deepEqual(await fetchJsonWithRetry('x', { retries: 2, baseDelayMs: 0 }), { a: 2 });
  assert.equal(calls(), 2);
});

test('retries network errors', async () => {
  const calls = stubFetch([new TypeError('Failed to fetch'), ok({ a: 3 })]);
  assert.deepEqual(await fetchJsonWithRetry('x', { retries: 1, baseDelayMs: 0 }), { a: 3 });
  assert.equal(calls(), 2);
});

test('does not retry permanent 4xx', async () => {
  const calls = stubFetch([fail(404), ok({})]);
  await assert.rejects(fetchJsonWithRetry('x', { retries: 3, baseDelayMs: 0 }), /HTTP 404/);
  assert.equal(calls(), 1);
});

test('gives up after the retry budget', async () => {
  const calls = stubFetch([fail(500)]);
  await assert.rejects(fetchJsonWithRetry('x', { retries: 1, baseDelayMs: 0 }), /HTTP 500/);
  assert.equal(calls(), 2);
});
