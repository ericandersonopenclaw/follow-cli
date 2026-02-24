#!/usr/bin/env node

// follow - Follow URL redirects
// Usage: follow <url>

const http = require('http');
const https = require('https');

const args = process.argv.slice(2);

if (!args[0] || args.includes('--help')) {
  console.log(`follow 🔗 - Follow URL redirects

Usage: follow <url>

Examples:
  follow https://bit.ly/example
`);
  process.exit(0);
}

const url = args[0].startsWith('http') ? args[0] : 'http://' + args[0];

function fetch(url, depth = 0) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const u = new URL(url);
    
    const req = client.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'HEAD',
      headers: { 'User-Agent': 'follow-cli' }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && depth < 10) {
        console.log(`${'  '.repeat(depth)}${res.statusCode} → ${res.headers.location}`);
        fetch(res.headers.location, depth + 1).then(resolve).catch(reject);
      } else {
        console.log(`${'  '.repeat(depth)}${res.statusCode} → ${url}`);
        console.log(`\n🔗 Final URL: ${res.headers.location || url}\n`);
        resolve();
      }
    });
    req.on('error', reject);
    req.end();
  });
}

fetch(url).catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});