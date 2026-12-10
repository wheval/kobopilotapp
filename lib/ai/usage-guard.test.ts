import { beforeEach, describe, expect, it } from "vitest";

import { consumeAiQuota, isCrossSite, resetUsageStore, usageLimits } from "@/lib/ai/usage-guard";

const env = { AI_DAILY_LIMIT_PER_VISITOR: "2", AI_DAILY_LIMIT_SITE: "3" };
const now = new Date("2026-12-10T12:00:00Z");

beforeEach(() => resetUsageStore());

describe("consumeAiQuota", () => {
  it("enforces the per-visitor cap without spending site quota on refusals", async () => {
    expect(await consumeAiQuota("a", { now, env })).toEqual({ allowed: true });
    expect(await consumeAiQuota("a", { now, env })).toEqual({ allowed: true });
    expect(await consumeAiQuota("a", { now, env })).toEqual({ allowed: false, reason: "visitor-daily" });
    // a's refusal didn't count against the site, so b still gets the 3rd site slot
    expect(await consumeAiQuota("b", { now, env })).toEqual({ allowed: true });
  });

  it("enforces the site-wide cap", async () => {
    await consumeAiQuota("a", { now, env });
    await consumeAiQuota("b", { now, env });
    await consumeAiQuota("c", { now, env });
    expect(await consumeAiQuota("d", { now, env })).toEqual({ allowed: false, reason: "site-daily" });
  });

  it("resets on a new UTC day", async () => {
    await consumeAiQuota("a", { now, env });
    await consumeAiQuota("a", { now, env });
    const tomorrow = new Date("2026-12-11T00:00:01Z");
    expect(await consumeAiQuota("a", { now: tomorrow, env })).toEqual({ allowed: true });
  });

  it("refuses everything when the kill switch is on", async () => {
    const off = { ...env, AI_CHAT_DISABLED: "true" };
    expect(await consumeAiQuota("a", { now, env: off })).toEqual({ allowed: false, reason: "disabled" });
  });
});

describe("usageLimits", () => {
  it("falls back to defaults for missing or invalid values", () => {
    const limits = usageLimits({ AI_DAILY_LIMIT_SITE: "nope" });
    expect(limits.siteDaily).toBe(400);
    expect(limits.perVisitorDaily).toBe(40);
    expect(limits.disabled).toBe(false);
  });
});

describe("isCrossSite", () => {
  const headers = (h: Record<string, string>) => new Headers(h);

  it("allows same-origin and origin-less requests", () => {
    expect(isCrossSite(headers({ origin: "https://kobopilot.app", host: "kobopilot.app" }))).toBe(false);
    expect(isCrossSite(headers({ host: "kobopilot.app" }))).toBe(false);
  });

  it("rejects other origins and malformed ones", () => {
    expect(isCrossSite(headers({ origin: "https://evil.example", host: "kobopilot.app" }))).toBe(true);
    expect(isCrossSite(headers({ origin: "not a url", host: "kobopilot.app" }))).toBe(true);
  });

  it("prefers x-forwarded-host behind a proxy", () => {
    expect(
      isCrossSite(
        headers({ origin: "https://kobopilot.app", host: "internal", "x-forwarded-host": "kobopilot.app" })
      )
    ).toBe(false);
  });
});

describe("signed-in users", () => {
  it("get their own (higher) daily allowance, separate from guests", async () => {
    const limits = { AI_DAILY_LIMIT_PER_VISITOR: "1", AI_DAILY_LIMIT_PER_USER: "2", AI_DAILY_LIMIT_SITE: "10" };
    const user = { kind: "user", id: "u1" } as const;
    expect(await consumeAiQuota(user, { now, env: limits })).toEqual({ allowed: true });
    expect(await consumeAiQuota(user, { now, env: limits })).toEqual({ allowed: true });
    expect(await consumeAiQuota(user, { now, env: limits })).toEqual({ allowed: false, reason: "visitor-daily" });
    expect(await consumeAiQuota({ kind: "guest", ip: "1.2.3.4" }, { now, env: limits })).toEqual({ allowed: true });
  });
});
