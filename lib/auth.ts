import "server-only";

import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

import { getPool, hasDatabase } from "@/lib/db";

/** Accounts work only when both a database and a signing secret are configured. */
export function accountsEnabled(): boolean {
  return hasDatabase() && Boolean(process.env.BETTER_AUTH_SECRET);
}

function googleProvider() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  return clientId && clientSecret ? { google: { clientId, clientSecret } } : {};
}

function createAuth() {
  return betterAuth({
    appName: "Kobopilot",
    database: getPool(),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    socialProviders: googleProvider(),
    session: {
      // Signed cookie cache: most session reads skip the database.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    rateLimit: { enabled: true, storage: "database" },
    plugins: [nextCookies()], // keep last
  });
}

let instance: ReturnType<typeof createAuth> | null = null;

/** Lazily created so `next build` works without database or secret. */
export function getAuth() {
  if (!instance) instance = createAuth();
  return instance;
}

/** The signed-in user for a request, or null (also null when accounts are off). */
export async function getSessionUser(headers: Headers) {
  if (!accountsEnabled()) return null;
  try {
    const session = await getAuth().api.getSession({ headers });
    return session?.user ?? null;
  } catch {
    return null;
  }
}
