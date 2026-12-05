'use strict';

/**
 * Sliding window log: remembers the time of each request in the last
 * `windowMs` and allows at most `limit` of them. Exact, but uses more memory.
 */
class SlidingWindow {
  constructor({ limit, windowMs, now = Date.now }) {
    if (!(limit > 0) || !(windowMs > 0)) throw new RangeError('limit and windowMs must be positive');
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
    this.logs = new Map();
  }

  take(key) {
    const t = this.now();
    const log = (this.logs.get(key) || []).filter((x) => x > t - this.windowMs);
    const allowed = log.length < this.limit;
    if (allowed) log.push(t);
    this.logs.set(key, log);
    const retryAfterMs = allowed ? 0 : log[0] + this.windowMs - t;
    return { allowed, remaining: this.limit - log.length, retryAfterMs };
  }

  /** Drop keys with no recent requests, to keep memory bounded. */
  sweep() {
    const t = this.now();
    for (const [k, log] of this.logs) {
      if (!log.some((x) => x > t - this.windowMs)) this.logs.delete(k);
    }
  }
}

module.exports = { SlidingWindow };
