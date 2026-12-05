'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { rateLimit, SlidingWindow } = require('../src');

function fakeRes() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = b; },
  };
}

test('passes allowed requests and blocks others with 429', () => {
  const mw = rateLimit(new SlidingWindow({ limit: 1, windowMs: 10000 }));
  let calls = 0;
  const res1 = fakeRes();
  mw({ ip: '1.1.1.1' }, res1, () => { calls += 1; });
  const res2 = fakeRes();
  mw({ ip: '1.1.1.1' }, res2, () => { calls += 1; });
  assert.strictEqual(calls, 1);
  assert.strictEqual(res2.statusCode, 429);
  assert.ok(Number(res2.headers['Retry-After']) >= 1);
  assert.strictEqual(res2.body, 'Too Many Requests');
});

test('custom key function separates users', () => {
  const mw = rateLimit(new SlidingWindow({ limit: 1, windowMs: 10000 }), { keyFn: (r) => r.user });
  let calls = 0;
  mw({ user: 'a' }, fakeRes(), () => { calls += 1; });
  mw({ user: 'b' }, fakeRes(), () => { calls += 1; });
  assert.strictEqual(calls, 2);
});
