// Cloudflare D1's shape on Node's own SQLite, so the Worker's real SQL runs in tests. Plan: §21.
import { DatabaseSync } from 'node:sqlite';

export function fakeD1() {
  const db = new DatabaseSync(':memory:');
  const conv = (sql) => sql.replace(/\?(\d+)/g, (_, n) => `:p${n}`);
  const args = (a) => Object.fromEntries(a.map((v, i) => [`p${i + 1}`, v === undefined ? null : v]));
  const stmt = (sql, a = []) => ({
    bind: (...b) => stmt(sql, b),
    exec: () => db.prepare(conv(sql)).run(args(a)),
    first: async () => db.prepare(conv(sql)).get(args(a)) ?? null,
    all: async () => ({ results: db.prepare(conv(sql)).all(args(a)) }),
    run: async () => db.prepare(conv(sql)).run(args(a)),
  });
  return {
    prepare: (sql) => stmt(sql),
    async batch(list) {
      db.exec('BEGIN');
      try { const out = list.map((s) => s.exec()); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}
