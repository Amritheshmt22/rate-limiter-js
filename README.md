# rate-limiter-js

Two rate limiters for Node.js (token bucket and sliding window) plus a small Express-style middleware. No dependencies. Use it to stop one user or IP from sending too many requests.

## What it does

- `TokenBucket`: allows short bursts, then a steady rate. Good for APIs.
- `SlidingWindow`: allows at most N requests in the last X milliseconds. Exact counting.
- `rateLimit(limiter)`: middleware that sets `X-RateLimit-Remaining`, and answers `429 Too Many Requests` with a `Retry-After` header when blocked.
- Each user or IP is tracked separately by a key.

## How it works

- Token bucket: a bucket holds up to `capacity` tokens and refills at `refillPerSec`. Each request takes one token. When the bucket is empty the request is blocked, and `retryAfterMs` tells you how long to wait. Tokens are calculated from elapsed time when a request arrives, so no timers run in the background.
- Sliding window: keeps the time of each recent request, drops the old ones, and compares the count to the limit.
- The clock is injectable (`now`), so tests move time by hand and never sleep.

## Key files

| File | Purpose |
| --- | --- |
| `src/tokenBucket.js` | token bucket limiter |
| `src/slidingWindow.js` | sliding window limiter |
| `src/middleware.js` | Express-style middleware |
| `test/` | 10 tests using Node's built-in test runner |
| `example.js` | tiny demo server |

## How to run

```bash
npm test                # needs Node 18+, nothing to install
node example.js         # then call http://localhost:3000 several times
```

```js
const { TokenBucket, rateLimit } = require('./src');
app.use(rateLimit(new TokenBucket({ capacity: 10, refillPerSec: 5 })));
```

Demo result: 3 quick requests return 200, the next ones return 429.

## What I learned

- Token bucket and sliding window trade memory for exactness.
- Computing refill from elapsed time is simpler than timers.
- Injecting the clock makes time-based code easy to test.

## AI assistance

This project was planned, written and tested with an AI assistant working on behalf of the repository owner. The code was run and tested before upload (10 passing tests and a live demo).
