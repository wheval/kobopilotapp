import { describe, expect, it } from "vitest";

import {
  isEmptyProgress,
  mergeProgress,
  mergeSnapshots,
  pickTrading,
  snapshotSchema,
  type ProgressSnapshot,
  type TradingSnapshot,
} from "@/lib/sync/snapshot";

const progress = (over: Partial<ProgressSnapshot> = {}): ProgressSnapshot => ({
  completedLessonIds: [],
  quizScores: {},
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  onboardingComplete: false,
  appTourComplete: false,
  learningGoal: null,
  ...over,
});

const trading = (over: Partial<TradingSnapshot> = {}): TradingSnapshot => ({
  cash: 1_000_000,
  holdings: [],
  trades: [],
  changedAt: 0,
  ...over,
});

describe("mergeProgress", () => {
  it("keeps everything learned on either device", () => {
    const merged = mergeProgress(
      progress({ completedLessonIds: ["a", "b"], quizScores: { a: 67, b: 100 }, xp: 200, streak: 3, lastActiveDate: "2026-12-09" }),
      progress({ completedLessonIds: ["b", "c"], quizScores: { a: 100, c: 67 }, xp: 150, streak: 5, lastActiveDate: "2026-12-10", onboardingComplete: true, learningGoal: "both" })
    );
    expect(merged.completedLessonIds.sort()).toEqual(["a", "b", "c"]);
    expect(merged.quizScores).toEqual({ a: 100, b: 100, c: 67 });
    expect(merged.xp).toBe(200);
    expect(merged.streak).toBe(5);
    expect(merged.lastActiveDate).toBe("2026-12-10");
    expect(merged.onboardingComplete).toBe(true);
    expect(merged.learningGoal).toBe("both");
  });
});

describe("pickTrading", () => {
  it("keeps the more recently changed portfolio", () => {
    const older = trading({ cash: 900_000, changedAt: 1 });
    const newer = trading({ cash: 800_000, changedAt: 2 });
    expect(pickTrading(older, newer)).toBe(newer);
    expect(pickTrading(newer, older)).toBe(newer);
  });
});

describe("mergeSnapshots", () => {
  it("merges progress and picks one portfolio", () => {
    const merged = mergeSnapshots(
      { progress: progress({ xp: 10 }), trading: trading({ changedAt: 5 }) },
      { progress: progress({ xp: 30 }), trading: trading({ changedAt: 3 }) }
    );
    expect(merged.progress.xp).toBe(30);
    expect(merged.trading.changedAt).toBe(5);
  });
});

describe("isEmptyProgress", () => {
  it("is true only for a learner who hasn't started", () => {
    expect(isEmptyProgress(progress())).toBe(true);
    expect(isEmptyProgress(progress({ xp: 20 }))).toBe(false);
    expect(isEmptyProgress(progress({ onboardingComplete: true }))).toBe(false);
  });
});

describe("snapshotSchema", () => {
  it("rejects malformed or oversized data", () => {
    expect(snapshotSchema.safeParse({ progress: progress(), trading: trading() }).success).toBe(true);
    expect(snapshotSchema.safeParse({ progress: progress({ xp: -1 }), trading: trading() }).success).toBe(false);
    expect(
      snapshotSchema.safeParse({
        progress: progress({ completedLessonIds: Array.from({ length: 201 }, (_, i) => `l${i}`) }),
        trading: trading(),
      }).success
    ).toBe(false);
  });
});
