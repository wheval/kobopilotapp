import "server-only";

import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

/** True when a Postgres connection string is configured. */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

let pool: Pool | null = null;

/**
 * One shared pool per server instance (concurrent requests on a Fluid Compute
 * instance reuse it). Created lazily so builds don't need DATABASE_URL.
 */
export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    attachDatabasePool(pool);
  }
  return pool;
}
