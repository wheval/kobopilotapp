"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { KoboMark } from "@/components/mascot/kobo-mark";
import { authClient } from "@/lib/auth-client";
import { ACCOUNTS_ENABLED, GOOGLE_AUTH_ENABLED } from "@/lib/features";
import { useProgressStore } from "@/lib/store/progress-store";

const DISMISS_KEY = "kobopilot-backup-nudge-dismissed-at";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

function snoozed(): boolean {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(at) && Date.now() - at < SNOOZE_MS;
  } catch {
    return false;
  }
}

/**
 * Optional, dismissible prompt to back up progress to an account. Shown to guests only
 * once there's something worth keeping (a passed lesson or a 2+ day streak).
 * Nothing in the app requires an account.
 */
export function BackupNudge() {
  if (!ACCOUNTS_ENABLED) return null;
  return <BackupNudgeInner />;
}

function BackupNudgeInner() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const streak = useProgressStore((s) => s.streak);
  const lessonsDone = useProgressStore((s) => s.completedLessonIds.length);
  const [hidden, setHidden] = useState(snoozed);

  const worthKeeping = lessonsDone > 0 || streak >= 2;
  if (hidden || isPending || session || !worthKeeping) return null;

  const what =
    streak >= 2
      ? `your ${streak}-day streak`
      : `your ${lessonsDone} finished lesson${lessonsDone === 1 ? "" : "s"}`;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // storage unavailable: just hide for this visit
    }
    setHidden(true);
  };

  return (
    <section className="relative flex items-center gap-4 rounded-xl border-2 border-b-4 border-hairline-strong bg-paper p-4 pr-10">
      <KoboMark variant="head" mood="happy" className="size-11 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-extrabold lowercase text-ink">keep {what} safe</p>
        <p className="mt-0.5 text-sm lowercase text-ink/60">
          it&apos;s saved on this device only. back it up to use it on any phone or laptop.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {GOOGLE_AUTH_ENABLED ? (
            <button
              type="button"
              onClick={() =>
                authClient.signIn.social({ provider: "google", callbackURL: pathname || "/dashboard" })
              }
              className="min-h-10 rounded-xl border-b-4 border-b-[#46a302] bg-[#58cc02] px-4 text-xs font-extrabold uppercase tracking-wide text-white hover:brightness-110"
            >
              back up with google
            </button>
          ) : (
            <a
              href={`/sign-up?next=${encodeURIComponent(pathname || "/dashboard")}`}
              className="inline-flex min-h-10 items-center rounded-xl border-b-4 border-b-[#46a302] bg-[#58cc02] px-4 text-xs font-extrabold uppercase tracking-wide text-white hover:brightness-110"
            >
              back it up
            </a>
          )}
          <button
            type="button"
            onClick={dismiss}
            className="text-xs font-bold lowercase text-ink/50 underline hover:text-ink"
          >
            not now
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg text-ink/40 hover:bg-cloud hover:text-ink"
      >
        <X className="size-4" />
      </button>
    </section>
  );
}
