import { z } from "zod";

/** The parts of the progress store that sync to an account. */
export const progressSchema = z.object({
  completedLessonIds: z.array(z.string().max(64)).max(200),
  quizScores: z.record(z.string().max(64), z.number().min(0).max(100)),
  xp: z.number().int().min(0).max(10_000_000),
  streak: z.number().int().min(0).max(100_000),
  lastActiveDate: z.string().max(10).nullable(),
  onboardingComplete: z.boolean(),
  appTourComplete: z.boolean(),
  learningGoal: z.enum(["learn", "practice", "both"]).nullable(),
});

const holdingSchema = z.object({
  symbol: z.string().max(16),
  name: z.string().max(80),
  quantity: z.number().int().min(0),
  avgPrice: z.number().min(0),
});

const tradeSchema = z.object({
  id: z.string().max(64),
  symbol: z.string().max(16),
  side: z.enum(["buy", "sell"]),
  quantity: z.number().int().min(0),
  price: z.number().min(0),
  total: z.number().min(0),
  timestamp: z.number(),
});

/** The parts of the trading store that sync to an account. */
export const tradingSchema = z.object({
  cash: z.number().min(0),
  holdings: z.array(holdingSchema).max(100),
  trades: z.array(tradeSchema).max(500),
  /** Client clock (ms) of the last portfolio change; decides which copy wins. */
  changedAt: z.number().int().min(0),
});

export const snapshotSchema = z.object({
  progress: progressSchema,
  trading: tradingSchema,
});

export type ProgressSnapshot = z.infer<typeof progressSchema>;
export type TradingSnapshot = z.infer<typeof tradingSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;

/** True when nothing has happened yet (a brand-new guest or a brand-new account). */
export function isEmptyProgress(p: ProgressSnapshot): boolean {
  return p.completedLessonIds.length === 0 && p.xp === 0 && !p.onboardingComplete;
}

/**
 * Combine progress from two devices without losing anything: completed lessons are
 * unioned, quiz scores keep the best, and XP/streak keep the higher value.
 */
export function mergeProgress(a: ProgressSnapshot, b: ProgressSnapshot): ProgressSnapshot {
  const quizScores: Record<string, number> = { ...a.quizScores };
  for (const [id, score] of Object.entries(b.quizScores)) {
    quizScores[id] = Math.max(quizScores[id] ?? 0, score);
  }
  const lastActiveDate =
    [a.lastActiveDate, b.lastActiveDate].filter((d): d is string => !!d).sort().pop() ?? null;
  return {
    completedLessonIds: [...new Set([...a.completedLessonIds, ...b.completedLessonIds])],
    quizScores,
    xp: Math.max(a.xp, b.xp),
    streak: Math.max(a.streak, b.streak),
    lastActiveDate,
    onboardingComplete: a.onboardingComplete || b.onboardingComplete,
    appTourComplete: a.appTourComplete || b.appTourComplete,
    learningGoal: a.learningGoal ?? b.learningGoal,
  };
}

/** A play portfolio can't be merged meaningfully: the most recently changed one wins. */
export function pickTrading(a: TradingSnapshot, b: TradingSnapshot): TradingSnapshot {
  return b.changedAt > a.changedAt ? b : a;
}

export function mergeSnapshots(local: Snapshot, remote: Snapshot): Snapshot {
  return {
    progress: mergeProgress(local.progress, remote.progress),
    trading: pickTrading(local.trading, remote.trading),
  };
}
