"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { KoboMascot } from "@/components/mascot/kobo-mascot";
import { DuoButton } from "@/components/ui/duo-button";
import { authClient } from "@/lib/auth-client";
import { ACCOUNTS_ENABLED, GOOGLE_AUTH_ENABLED } from "@/lib/features";

type Mode = "sign-in" | "sign-up";

/** Only allow same-site relative redirects after sign-in. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

const fieldClass =
  "mt-1.5 w-full rounded-xl border-2 border-hairline-strong bg-paper px-4 py-3 text-base text-ink outline-none transition-colors focus:border-primary";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // With Google available, email is the quieter fallback behind a link.
  const [showEmail, setShowEmail] = useState(!GOOGLE_AUTH_ENABLED);
  const signUp = mode === "sign-up";

  if (!ACCOUNTS_ENABLED) {
    return (
      <div className="flex flex-col items-center text-center">
        <KoboMascot mood="thinking" size="md" speech="accounts are coming soon!" />
        <p className="mt-6 max-w-sm text-ink/70">
          For now your progress is saved on this device. You can keep learning without an account.
        </p>
        <div className="mt-6 w-full max-w-xs">
          <DuoButton href="/dashboard" variant="success" fullWidth>
            keep learning
          </DuoButton>
        </div>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = signUp
      ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
      : await authClient.signIn.email({ email: email.trim(), password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "That didn't work. Please try again.");
      return;
    }
    router.replace(next);
    router.refresh();
  };

  return (
    <div className="w-full">
      <div className="text-center">
        <h1 className="text-3xl font-black tracking-tight text-ink">
          {signUp ? "Back up your progress" : "Welcome back"}
        </h1>
        <p className="mt-2 text-ink/65">
          {signUp
            ? "Free and optional. Keep your lessons, XP, streak and play portfolio on any device."
            : "Sign in to pick up where you left off."}
        </p>
      </div>

      {GOOGLE_AUTH_ENABLED && (
        <>
          <button
            type="button"
            onClick={() => authClient.signIn.social({ provider: "google", callbackURL: next })}
            className="mt-7 flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border-2 border-b-4 border-hairline-strong bg-paper font-bold text-ink hover:bg-cloud"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
              <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z" />
              <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
              <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z" />
            </svg>
            Continue with Google
          </button>
          {showEmail ? (
            <p className="my-5 text-center text-sm font-bold text-ink/40">or</p>
          ) : (
            <button
              type="button"
              onClick={() => setShowEmail(true)}
              className="mt-5 w-full text-center text-sm font-bold text-ink/55 underline hover:text-ink"
            >
              use email instead
            </button>
          )}
        </>
      )}

      {showEmail && (
        <form onSubmit={submit} className={GOOGLE_AUTH_ENABLED ? "space-y-4" : "mt-7 space-y-4"}>
          {signUp && (
            <label className="block text-sm font-bold text-ink">
              Name
              <input
                className={fieldClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
                minLength={2}
                maxLength={40}
              />
            </label>
          )}
          <label className="block text-sm font-bold text-ink">
            Email
            <input
              className={fieldClass}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label className="block text-sm font-bold text-ink">
            Password
            <input
              className={fieldClass}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={signUp ? "new-password" : "current-password"}
              required
              minLength={8}
            />
            {signUp && <span className="mt-1 block text-xs font-normal text-ink/50">At least 8 characters.</span>}
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-[#ffdfe0] px-4 py-3 text-sm font-bold text-destructive">
              {error}
            </p>
          )}

          <DuoButton type="submit" variant="success" fullWidth disabled={busy}>
            {busy ? "please wait…" : signUp ? "back up my progress" : "sign in"}
          </DuoButton>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-ink/65">
        {signUp ? "Already backed up? " : "New here? "}
        <Link
          href={`${signUp ? "/sign-in" : "/sign-up"}${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-bold text-primary underline"
        >
          {signUp ? "Sign in" : "Back up your progress"}
        </Link>
      </p>
      {signUp && (
        <p className="mt-4 text-center text-xs text-ink/45">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline">Terms</Link> and{" "}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      )}
    </div>
  );
}
