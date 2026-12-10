import { describe, expect, it } from "vitest";

import { requiredToPass, scoreHeadline } from "@/lib/quiz-utils";

describe("requiredToPass", () => {
  it.each([
    [3, 2],
    [4, 3],
    [5, 4],
    [6, 4],
  ])("needs %i → %i correct", (total, needed) => {
    expect(requiredToPass(total)).toBe(needed);
  });
});

describe("scoreHeadline", () => {
  it("scales with the score", () => {
    expect(scoreHeadline(100)).toBe("amazing!");
    expect(scoreHeadline(0)).toBe("keep practicing!");
  });
});
