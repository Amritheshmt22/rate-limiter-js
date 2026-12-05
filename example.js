'use strict';
// Run: node example.js  (plain Node http server, no dependencies)
const http = require('http');
const { TokenBucket, rateLimit } = require('./src');

const limit = rateLimit(new TokenBucket({ capacity: 3, refillPerSec: 1 }), {
  keyFn: (req) => req.socket.remoteAddress,
});

http.createServer((req, res) => {
  limit(req, res, () => res.end('ok\n'));
}).listen(3000, () => console.log('http://localhost:3000 allows a burst of 3, then 1 request per second'));
