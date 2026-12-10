import { describe, expect, it } from "vitest";

import { getMarketSession, msUntilClose } from "@/lib/market/market-hours";

const HOUR = 60 * 60 * 1000;
// NGX trades 09:00–16:00 WAT (UTC+1) on weekdays. 2026-12-09 is a Wednesday.

describe("getMarketSession", () => {
  it("is open mid-session", () => {
    const at = new Date("2026-12-09T10:00:00Z"); // 11:00 WAT
    expect(getMarketSession(at)).toEqual({ isOpen: true, reason: "open", msUntilOpen: 0 });
    expect(msUntilClose(at)).toBe(5 * HOUR);
  });

  it("counts down to the open before 09:00 WAT", () => {
    const s = getMarketSession(new Date("2026-12-09T07:00:00Z")); // 08:00 WAT
    expect(s.reason).toBe("before-open");
    expect(s.msUntilOpen).toBe(1 * HOUR);
  });

  it("rolls Friday's close over to Monday's open", () => {
    const s = getMarketSession(new Date("2026-12-11T16:00:00Z")); // Fri 17:00 WAT
    expect(s.reason).toBe("after-close");
    expect(s.msUntilOpen).toBe(64 * HOUR); // → Mon 09:00 WAT
  });

  it("is closed at the weekend", () => {
    const at = new Date("2026-12-12T12:00:00Z"); // Saturday
    expect(getMarketSession(at).reason).toBe("weekend");
    expect(msUntilClose(at)).toBe(0);
  });
});
