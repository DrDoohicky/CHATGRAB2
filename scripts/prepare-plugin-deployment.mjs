import fs from 'node:fs';
import assert from 'node:assert/strict';

assert(fs.existsSync('dist/index.html'),'Build the workspace first.');
fs.copyFileSync('dist/index.html','dist/workspace.html');
if(process.env.VERCEL_ENV==='preview'){
  assert.deepEqual(fs.readFileSync('dist/index.html'),fs.readFileSync('dist/workspace.html'));
  console.log('Private preview opens ChatGrab directly at / and /workspace.');
}else{
  fs.copyFileSync('public/between-releases.html','dist/index.html');
  assert.deepEqual(fs.readFileSync('dist/index.html'),fs.readFileSync('public/between-releases.html'));
  console.log('Holding page preserved byte-for-byte; workspace retained at /workspace.');
}
