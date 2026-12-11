import "server-only";

import type { Pool } from "pg";

import type { UsageStore } from "@/lib/ai/usage-guard";

/**
 * Usage counters in Postgres (table usage_counter), shared by every server instance.
 * Expired rows restart at 1; a small share of writes also sweep old rows.
 * On any database error it defers to `fallback` so the chat keeps working.
 */
export function pgUsageStore(pool: Pool, fallback: UsageStore): UsageStore {
  return {
    async increment(key, ttlMs) {
      try {
        const { rows } = await pool.query<{ count: number }>(
          `insert into usage_counter (key, count, expires_at)
           values ($1, 1, now() + ($2 || ' milliseconds')::interval)
           on conflict (key) do update set
             count = case when usage_counter.expires_at <= now() then 1
                          else usage_counter.count + 1 end,
             expires_at = case when usage_counter.expires_at <= now() then excluded.expires_at
                               else usage_counter.expires_at end
           returning count`,
          [key, String(ttlMs)]
        );
        if (Math.random() < 0.01) {
          void pool.query("delete from usage_counter where expires_at <= now()").catch(() => {});
        }
        return rows[0]?.count ?? 1;
      } catch {
        return fallback.increment(key, ttlMs);
      }
    },
    async get(key) {
      try {
        const { rows } = await pool.query<{ count: number }>(
          "select count from usage_counter where key = $1 and expires_at > now()",
          [key]
        );
        return rows[0]?.count ?? 0;
      } catch {
        return fallback.get(key);
      }
    },
  };
}
