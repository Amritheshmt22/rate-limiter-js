'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { SlidingWindow } = require('../src');

function clock() {
  let t = 1000;
  const now = () => t;
  now.advance = (ms) => { t += ms; };
  return now;
}

test('blocks after the limit inside the window', () => {
  const now = clock();
  const w = new SlidingWindow({ limit: 2, windowMs: 1000, now });
  assert.ok(w.take('a').allowed);
  assert.ok(w.take('a').allowed);
  const r = w.take('a');
  assert.strictEqual(r.allowed, false);
  assert.strictEqual(r.retryAfterMs, 1000);
});

test('allows again once old requests slide out', () => {
  const now = clock();
  const w = new SlidingWindow({ limit: 1, windowMs: 1000, now });
  w.take('a');
  now.advance(1001);
  assert.ok(w.take('a').allowed);
});

test('sweep removes idle keys', () => {
  const now = clock();
  const w = new SlidingWindow({ limit: 1, windowMs: 1000, now });
  w.take('a');
  now.advance(5000);
  w.sweep();
  assert.strictEqual(w.logs.size, 0);
});
