"use client";

import { MarketProvider } from "@/components/market/market-provider";
import { AccountSync } from "@/components/app/account-sync";
import { AiChatFab } from "@/components/app/ai-chat";
import { ACCOUNTS_ENABLED } from "@/lib/features";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MarketProvider>
      {children}
      {ACCOUNTS_ENABLED && <AccountSync />}
      <AiChatFab />
    </MarketProvider>
  );
}
