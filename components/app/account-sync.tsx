"use client";

import { useEffect } from "react";

import { authClient } from "@/lib/auth-client";
import { ACCOUNTS_ENABLED } from "@/lib/features";
import { useLearnerDataHydrated } from "@/lib/store/hydration";
import { useProgressStore } from "@/lib/store/progress-store";
import { useTradingStore } from "@/lib/store/trading-store";
import { useUserStore } from "@/lib/store/user-store";
import {
  isEmptyProgress,
  mergeSnapshots,
  type Snapshot,
} from "@/lib/sync/snapshot";

const SAVE_DELAY_MS = 2000;

function readLocal(): Snapshot {
  const p = useProgressStore.getState();
  const t = useTradingStore.getState();
  return {
    progress: {
      completedLessonIds: p.completedLessonIds,
      quizScores: p.quizScores,
      xp: p.xp,
      streak: p.streak,
      lastActiveDate: p.lastActiveDate,
      onboardingComplete: p.onboardingComplete,
      appTourComplete: p.appTourComplete,
      learningGoal: p.learningGoal,
    },
    trading: {
      cash: t.cash,
      holdings: t.holdings,
      trades: t.trades.slice(0, 500),
      changedAt: t.changedAt,
    },
  };
}

function applyLocal(s: Snapshot) {
  useProgressStore.setState(s.progress);
  useTradingStore.setState({
    cash: s.trading.cash,
    holdings: s.trading.holdings,
    trades: s.trading.trades,
    changedAt: s.trading.changedAt,
  });
}

async function save(snapshot: Snapshot, keepalive = false) {
  await fetch("/api/sync", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(snapshot),
    keepalive,
  });
}

/**
 * Keeps a signed-in learner's progress and play portfolio in their account.
 * On sign-in it merges this device with the account, then saves changes shortly after
 * they happen (and once more when the tab is hidden). Guests are untouched.
 */
export function AccountSync() {
  const { data: session } = authClient.useSession();
  // Wait for this device's saved progress to load, or the merge would start from defaults.
  const hydrated = useLearnerDataHydrated();
  const userId = ACCOUNTS_ENABLED && hydrated ? session?.user?.id : undefined;
  const userName = session?.user?.name;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    let ready = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      if (!ready) return;
      clearTimeout(timer);
      timer = setTimeout(() => void save(readLocal()).catch(() => {}), SAVE_DELAY_MS);
    };
    const flush = () => {
      if (!ready || document.visibilityState !== "hidden") return;
      clearTimeout(timer);
      void save(readLocal(), true).catch(() => {});
    };

    const unsubProgress = useProgressStore.subscribe(schedule);
    const unsubTrading = useTradingStore.subscribe(schedule);
    document.addEventListener("visibilitychange", flush);

    (async () => {
      try {
        const res = await fetch("/api/sync", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const { snapshot } = (await res.json()) as { snapshot: Snapshot | null };
        const local = readLocal();
        const merged =
          !snapshot
            ? local
            : isEmptyProgress(local.progress) && local.trading.changedAt === 0
              ? snapshot
              : mergeSnapshots(local, snapshot);
        if (cancelled) return;
        applyLocal(merged);
        ready = true;
        await save(merged);
      } catch {
        // offline or server error: progress stays on this device and syncs next time
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubProgress();
      unsubTrading();
      document.removeEventListener("visibilitychange", flush);
    };
  }, [userId]);

  // Use the account name for the share card when no local profile name is set.
  useEffect(() => {
    if (!userId || !userName) return;
    const { displayName, setProfile } = useUserStore.getState();
    if (!displayName) setProfile(userName);
  }, [userId, userName]);

  return null;
}
