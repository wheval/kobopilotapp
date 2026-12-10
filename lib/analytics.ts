import { track as vercelTrack } from "@vercel/analytics";

/**
 * Product events, in one place so names stay consistent.
 * Page views are tracked automatically by <Analytics />. Custom events show up in
 * Vercel Web Analytics on plans that include them; elsewhere they're a harmless no-op.
 * Never put personal data (names, emails) in properties.
 */
type Events = {
  onboarding_completed: { goal: string };
  lesson_passed: { lesson: string; score: number };
  lesson_failed: { lesson: string; score: number };
  trade_placed: { side: string; symbol: string };
  chat_message_sent: { mode: string };
};

export function track<E extends keyof Events>(event: E, props: Events[E]) {
  try {
    vercelTrack(event, props);
  } catch {
    // analytics must never break the app
  }
}
