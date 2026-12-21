// The first request after a deploy applies any pending migration; the API answers 503 maintenance only while
// that runs or if it fails, and /ops shows why. Plan: CLAUDE.md §1.
import { schemaIsCurrent, migrationStatus, applyPending } from './migrate.js';
// ---- copied from Lifehack, kept the same in both (tests/worker-copies.test.mjs) ----
export const RETRY_MS = 60 * 1000;

const current = new WeakSet();
const running = new WeakMap();
const failedAt = new WeakMap();

async function applyIfPending(db) {
  const rows = await migrationStatus(db);
  if (!rows.some((r) => r.state === 'pending')) return;
  const { log, halted } = await applyPending(db);
  for (const l of log) {
    if (l.ok) console.log(`migration ${l.id} ${l.name}: applied by itself (${l.statements} statements)`);
    else console.error(`migration ${l.id} ${l.name}: failed when applied by itself: ${l.error}`);
  }
  if (halted) failedAt.set(db, Date.now());
}

export async function schemaReady(db) {
  if (current.has(db)) return true;
  try {
    if (await schemaIsCurrent(db)) { current.add(db); return true; }
    if (Date.now() - (failedAt.get(db) || 0) < RETRY_MS) return false;
    if (!running.has(db)) running.set(db, applyIfPending(db).finally(() => running.delete(db)));
    await running.get(db);
    if (await schemaIsCurrent(db)) { current.add(db); return true; }
  } catch (err) {
    console.error(`migrations: ${err?.message ?? err}`);
    failedAt.set(db, Date.now());
  }
  return false;
}
