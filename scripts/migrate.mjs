// Creates/updates the database schema: Better Auth's tables, then db/app-schema.sql.
// Usage: npm run db:migrate   (reads DATABASE_URL from the environment or .env.local)
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import pg from "pg";

if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });

try {
  // Must match the schema-affecting options in lib/auth.ts (plugins, rateLimit storage).
  const auth = betterAuth({
    database: pool,
    emailAndPassword: { enabled: true },
    rateLimit: { enabled: true, storage: "database" },
  });
  const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);
  const pending = toBeCreated.length + toBeAdded.length;
  if (pending) {
    await runMigrations();
    console.log(`auth schema: applied ${pending} change(s)`);
  } else {
    console.log("auth schema: up to date");
  }

  await pool.query(await readFile(new URL("../db/app-schema.sql", import.meta.url), "utf8"));
  console.log("app schema: up to date");
} finally {
  await pool.end();
}
