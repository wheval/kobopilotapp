"use client";

import { useEffect, useSyncExternalStore } from "react";

import { useChartFeedStore } from "@/lib/store/chart-feed-store";
import { useChatHistoryStore } from "@/lib/store/chat-history-store";
import { useProgressStore } from "@/lib/store/progress-store";
import { useSidebarStore } from "@/lib/store/sidebar-store";
import { useTradingStore } from "@/lib/store/trading-store";
import { useUserStore } from "@/lib/store/user-store";

/**
 * Persisted stores use `skipHydration`, so the server render and the first client render
 * both use defaults (no hydration mismatch). Saved data is loaded right after mount.
 */
const persisted = [
  useProgressStore,
  useTradingStore,
  useUserStore,
  useSidebarStore,
  useChatHistoryStore,
  useChartFeedStore,
] as const;

export function StoreHydration() {
  useEffect(() => {
    for (const store of persisted) void store.persist.rehydrate();
  }, []);
  return null;
}

const dataStores = [useProgressStore, useTradingStore] as const;

const subscribe = (onChange: () => void) => {
  const unsubs = dataStores.map((s) => s.persist.onFinishHydration(onChange));
  return () => unsubs.forEach((u) => u());
};
const allHydrated = () => dataStores.every((s) => s.persist.hasHydrated());

/** True once progress and portfolio have loaded from this device's storage. */
export function useLearnerDataHydrated(): boolean {
  return useSyncExternalStore(subscribe, allHydrated, () => false);
}
