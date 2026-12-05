'use strict';

/**
 * Express-style middleware. `limiter` is any object with take(key).
 * Sets RateLimit headers and answers 429 with Retry-After when blocked.
 */
function rateLimit(limiter, { keyFn = (req) => req.ip || 'anonymous' } = {}) {
  return function rateLimitMiddleware(req, res, next) {
    const r = limiter.take(keyFn(req));
    res.setHeader('X-RateLimit-Remaining', String(r.remaining));
    if (r.allowed) return next();
    res.setHeader('Retry-After', String(Math.ceil(r.retryAfterMs / 1000)));
    res.statusCode = 429;
    res.end('Too Many Requests');
  };
}

module.exports = { rateLimit };
