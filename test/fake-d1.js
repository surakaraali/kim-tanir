import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

// Gerçek SQLite üzerinde D1'in kullandığımız kadarı.
export function env() {
  const db = new DatabaseSync(':memory:');
  for (const f of ['0001_init.sql', '0002_choices.sql', '0003_notify.sql', '0004_drop_balls_tree.sql', '0005_kind.sql']) db.exec(readFileSync(new URL(`../migrations/${f}`, import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { DB: { prepare: (sql) => stmt(sql) }, sql: db };
}
