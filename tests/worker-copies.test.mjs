// The Worker code copied from Lifehack stays the same in both repos: each copy's fingerprint is Lifehack's own.
// A fix goes into both, then the fingerprint here changes. Plan: CLAUDE.md §6 (copied code).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';

const COPIES = {
  'lib/sql.js': 'ee79eec9f8dd03e61d7b1188301911698f14cc90592756c782e5458fea0c656c',
  'lib/util.js': '9ccd7aa4c8c35a0b49ae3d93acfbe214da66fba951e8a394dd890092d554e7a9',
  'lib/push.js': '2671f88bce7efbb62a8c5425d9d7416312a758cd5dc39ad9440c62091460d801',
  'migrate.js': 'ff8ad07318d8ee321283e404b3588fe12f035b5d0fcd705c71cb53ad5cb92a07',
  'gate.js': 'd6fd734aebf8981fb1eb16b41f2661db9d83da57f378694df4900e7b87f0084a',
  'ops.js': '5d118843524b40fe1a4d77243da208126f43abeffd3fd8d80803f4d9ffc929b4',
};
for (const [file, print] of Object.entries(COPIES)) {
  test(`${file} still matches Lifehack's copy`, () => {
    const t = fs.readFileSync(new URL(`../worker/src/${file}`, import.meta.url), 'utf8').split('(tests/worker-copies.test.mjs) ----\n')[1].split('// ---- end of the copy ----')[0];
    assert.equal(createHash('sha256').update(t).digest('hex'), print);
  });
}
