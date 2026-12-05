'use strict';

/**
 * Token bucket: a bucket holds up to `capacity` tokens and refills at
 * `refillPerSec`. Each request takes one token. Allows short bursts.
 * `now` is injectable so tests do not need real timers.
 */
class TokenBucket {
  constructor({ capacity, refillPerSec, now = Date.now }) {
    if (!(capacity > 0) || !(refillPerSec > 0)) throw new RangeError('capacity and refillPerSec must be positive');
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.now = now;
    this.buckets = new Map();
  }

  take(key, cost = 1) {
    const t = this.now();
    let b = this.buckets.get(key);
    if (!b) b = { tokens: this.capacity, last: t };
    b.tokens = Math.min(this.capacity, b.tokens + ((t - b.last) / 1000) * this.refillPerSec);
    b.last = t;
    const allowed = b.tokens >= cost;
    if (allowed) b.tokens -= cost;
    this.buckets.set(key, b);
    const retryAfterMs = allowed ? 0 : Math.ceil(((cost - b.tokens) / this.refillPerSec) * 1000);
    return { allowed, remaining: Math.floor(b.tokens), retryAfterMs };
  }
}

module.exports = { TokenBucket };
