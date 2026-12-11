import { beforeEach, describe, expect, it } from "vitest";

import { lessons } from "@/lib/lessons";
import { NGX_SEED_STOCKS } from "@/lib/market/ngx-seed";
import { PAPER_STARTING_CASH } from "@/lib/paper-trading";
import { useProgressStore } from "@/lib/store/progress-store";
import { useTradingStore } from "@/lib/store/trading-store";

const freshProgress = {
  completedLessonIds: [],
  quizScores: {},
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  onboardingComplete: false,
  appTourComplete: false,
  learningGoal: null,
};

describe("progress store", () => {
  beforeEach(() => useProgressStore.setState(freshProgress));

  it("gives onboarding XP once, without starting a streak", () => {
    useProgressStore.getState().completeOnboarding("both");
    useProgressStore.getState().completeOnboarding("both");
    const s = useProgressStore.getState();
    expect(s.xp).toBe(20);
    expect(s.streak).toBe(0);
    expect(s.onboardingComplete).toBe(true);
  });

  it("records a completed lesson, its score and the completion XP", () => {
    useProgressStore.getState().completeLesson(lessons[0].id, 100);
    const s = useProgressStore.getState();
    expect(s.completedLessonIds).toEqual([lessons[0].id]);
    expect(s.quizScores[lessons[0].id]).toBe(100);
    expect(s.xp).toBe(50);
    expect(s.streak).toBe(1);
    expect(s.getNextIncompleteLesson()?.id).toBe(lessons[1].id);
  });

  it("doesn't list a lesson twice when it's completed again", () => {
    useProgressStore.getState().completeLesson(lessons[0].id, 67);
    useProgressStore.getState().completeLesson(lessons[0].id, 100);
    expect(useProgressStore.getState().completedLessonIds).toEqual([lessons[0].id]);
  });
});

describe("trading store", () => {
  beforeEach(() => useTradingStore.getState().resetPortfolio());

  const stock = NGX_SEED_STOCKS.find((s) => s.symbol === "GTCO")!;

  it("buys at the current price and deducts cash", () => {
    const r = useTradingStore.getState().placeOrder("GTCO", "buy", 100);
    expect(r.success).toBe(true);
    const s = useTradingStore.getState();
    expect(s.cash).toBeCloseTo(PAPER_STARTING_CASH - stock.price * 100);
    expect(s.holdings.find((h) => h.symbol === "GTCO")?.quantity).toBe(100);
  });

  it("refuses orders it can't fill", () => {
    const { placeOrder } = useTradingStore.getState();
    expect(placeOrder("GTCO", "buy", 0).success).toBe(false);
    expect(placeOrder("NOPE", "buy", 1).success).toBe(false);
    expect(placeOrder("SEPLAT", "buy", 1_000_000).success).toBe(false);
    expect(placeOrder("GTCO", "sell", 1).success).toBe(false);
    expect(useTradingStore.getState().cash).toBe(PAPER_STARTING_CASH);
  });

  it("sells part of a holding and returns the cash", () => {
    const { placeOrder } = useTradingStore.getState();
    placeOrder("GTCO", "buy", 100);
    expect(placeOrder("GTCO", "sell", 40).success).toBe(true);
    const s = useTradingStore.getState();
    expect(s.holdings.find((h) => h.symbol === "GTCO")?.quantity).toBe(60);
    expect(s.cash).toBeCloseTo(PAPER_STARTING_CASH - stock.price * 60);
  });
});
