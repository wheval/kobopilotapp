import { beforeEach, describe, expect, it } from "vitest";

import { checkRateLimit, clientKey, resetRateLimits } from "@/lib/ai/rate-limit";

beforeEach(() => resetRateLimits());

describe("checkRateLimit", () => {
  it("allows 20 requests per 10 minutes, then asks the caller to wait", () => {
    const t = 1_000_000;
    for (let i = 0; i < 20; i++) expect(checkRateLimit("ip", t).allowed).toBe(true);
    const blocked = checkRateLimit("ip", t);
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("frees up once the window slides past", () => {
    const t = 1_000_000;
    for (let i = 0; i < 20; i++) checkRateLimit("ip", t);
    expect(checkRateLimit("ip", t + 10 * 60 * 1000 + 1).allowed).toBe(true);
  });

  it("tracks callers separately", () => {
    for (let i = 0; i < 20; i++) checkRateLimit("a", 0);
    expect(checkRateLimit("b", 0).allowed).toBe(true);
  });
});

describe("clientKey", () => {
  it("uses the first forwarded address", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(clientKey(new Headers())).toBe("anon");
  });
});
