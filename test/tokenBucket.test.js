'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { TokenBucket } = require('../src');

function clock() {
  let t = 0;
  const now = () => t;
  now.advance = (ms) => { t += ms; };
  return now;
}

test('allows a burst up to capacity then blocks', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 3, refillPerSec: 1, now });
  assert.ok(b.take('a').allowed);
  assert.ok(b.take('a').allowed);
  assert.ok(b.take('a').allowed);
  const r = b.take('a');
  assert.strictEqual(r.allowed, false);
  assert.strictEqual(r.retryAfterMs, 1000);
});

test('refills over time', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 2, refillPerSec: 2, now });
  b.take('a'); b.take('a');
  assert.strictEqual(b.take('a').allowed, false);
  now.advance(500);
  assert.strictEqual(b.take('a').allowed, true);
});

test('keys are independent', () => {
  const b = new TokenBucket({ capacity: 1, refillPerSec: 1, now: clock() });
  assert.ok(b.take('a').allowed);
  assert.ok(b.take('b').allowed);
});

test('never exceeds capacity', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 2, refillPerSec: 10, now });
  now.advance(60000);
  assert.strictEqual(b.take('a').remaining, 1);
});

test('rejects bad options', () => {
  assert.throws(() => new TokenBucket({ capacity: 0, refillPerSec: 1 }), RangeError);
});
