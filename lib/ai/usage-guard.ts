/**
 * Daily spend caps for the AI chat.
 *
 * A cap per visitor per day and a cap for the whole site per day. Hitting either one
 * doesn't break the chat: the route falls back to Kobo's scripted offline replies.
 *
 * Counters go through a tiny store interface. The default store lives in server memory
 * (per instance, reset on cold start); a shared store (e.g. Redis) can be plugged in with
 * setUsageStore() so the caps hold across every instance.
 */

export type UsageStore = {
  /** Add 1 to `key` and return the new count; the key expires after `ttlMs`. */
  increment(key: string, ttlMs: number): Promise<number>;
  /** Read a count without changing it (0 when missing). */
  get(key: string): Promise<number>;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function memoryStore(): UsageStore {
  const counts = new Map<string, { n: number; expires: number }>();
  const live = (key: string, now: number) => {
    const entry = counts.get(key);
    if (!entry || entry.expires <= now) {
      counts.delete(key);
      return undefined;
    }
    return entry;
  };
  return {
    async increment(key, ttlMs) {
      const now = Date.now();
      if (counts.size > 5000) {
        for (const [k, v] of counts) if (v.expires <= now) counts.delete(k);
      }
      const entry = live(key, now) ?? { n: 0, expires: now + ttlMs };
      entry.n += 1;
      counts.set(key, entry);
      return entry.n;
    },
    async get(key) {
      return live(key, Date.now())?.n ?? 0;
    },
  };
}

let store: UsageStore = memoryStore();

/** Swap the counter store, e.g. for a shared Redis-backed one. */
export function setUsageStore(next: UsageStore) {
  store = next;
}

/** Test seam: fresh in-memory counters. */
export function resetUsageStore() {
  store = memoryStore();
}

function positiveInt(value: string | undefined, fallback: number) {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

type Env = Record<string, string | undefined>;

export function usageLimits(env: Env = process.env) {
  return {
    disabled: env.AI_CHAT_DISABLED === "true",
    perVisitorDaily: positiveInt(env.AI_DAILY_LIMIT_PER_VISITOR, 40),
    perUserDaily: positiveInt(env.AI_DAILY_LIMIT_PER_USER, 80),
    siteDaily: positiveInt(env.AI_DAILY_LIMIT_SITE, 400),
  };
}

export type UsageDecision =
  | { allowed: true }
  | { allowed: false; reason: "disabled" | "visitor-daily" | "site-daily" };

/** Who is asking: a guest (keyed by IP) or a signed-in account (keyed by user id). */
export type Requester = { kind: "guest"; ip: string } | { kind: "user"; id: string };

/** UTC day bucket, e.g. "2026-12-10". */
function dayKey(now: Date) {
  return now.toISOString().slice(0, 10);
}

/**
 * Check the caps and, if allowed, count this request against them.
 * Checks before counting so a refused request doesn't burn quota.
 */
export async function consumeAiQuota(
  requester: Requester | string,
  { now = new Date(), env = process.env }: { now?: Date; env?: Env } = {}
): Promise<UsageDecision> {
  const limits = usageLimits(env);
  if (limits.disabled) return { allowed: false, reason: "disabled" };

  const who: Requester =
    typeof requester === "string" ? { kind: "guest", ip: requester } : requester;
  const day = dayKey(now);
  const siteKey = `ai:site:${day}`;
  const visitor =
    who.kind === "user" ? `ai:user:${who.id}:${day}` : `ai:visitor:${who.ip}:${day}`;
  const visitorLimit = who.kind === "user" ? limits.perUserDaily : limits.perVisitorDaily;

  if ((await store.get(siteKey)) >= limits.siteDaily) {
    return { allowed: false, reason: "site-daily" };
  }
  if ((await store.get(visitor)) >= visitorLimit) {
    return { allowed: false, reason: "visitor-daily" };
  }

  await store.increment(siteKey, DAY_MS);
  await store.increment(visitor, DAY_MS);
  return { allowed: true };
}

/**
 * True when a browser request comes from another site. Requests without an Origin
 * header (same-origin GETs, server-to-server) aren't judged here; BotID covers those.
 */
export function isCrossSite(headers: Headers): boolean {
  const origin = headers.get("origin");
  if (!origin) return false;
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}
