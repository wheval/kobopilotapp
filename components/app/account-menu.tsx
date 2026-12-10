"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { ACCOUNTS_ENABLED } from "@/lib/features";

/** Sidebar footer: who's signed in, or a nudge to save progress to an account. */
export function AccountMenu({ onNavigate }: { onNavigate?: () => void }) {
  if (!ACCOUNTS_ENABLED) {
    return (
      <p className="text-xs lowercase text-on-ink/60">
        guest mode · progress saves on this device
      </p>
    );
  }
  return <AccountMenuInner onNavigate={onNavigate} />;
}

function AccountMenuInner({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <div className="h-14" aria-hidden />;

  if (!session) {
    return (
      <p className="text-xs lowercase leading-relaxed text-on-ink/60">
        progress saves on this device.{" "}
        <Link
          href="/sign-in"
          onClick={onNavigate}
          className="font-bold text-on-ink/80 underline hover:text-on-ink"
        >
          back it up
        </Link>{" "}
        to use it anywhere.
      </p>
    );
  }

  const { name, email } = session.user;
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-lime text-sm font-black uppercase text-ink">
        {(name || email).slice(0, 1)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-on-ink">{name || "learner"}</p>
        <p className="truncate text-xs text-on-ink/60">{email}</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          await authClient.signOut();
          onNavigate?.();
          router.refresh();
        }}
        className="text-xs font-bold lowercase text-on-ink/70 underline hover:text-on-ink"
      >
        sign out
      </button>
    </div>
  );
}
