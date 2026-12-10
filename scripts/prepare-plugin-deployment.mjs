import fs from 'node:fs';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
assert(fs.existsSync('dist/index.html'),'Build the workspace first.');
fs.copyFileSync('dist/index.html','dist/workspace.html');
fs.copyFileSync('public/between-releases.html','dist/index.html');
assert.equal(createHash('sha256').update(fs.readFileSync('dist/index.html')).digest('hex'),createHash('sha256').update(fs.readFileSync('public/between-releases.html')).digest('hex'));
console.log('Holding page preserved byte-for-byte; workspace retained at /workspace.');
