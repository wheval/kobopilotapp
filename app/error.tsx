"use client";

import { useEffect } from "react";

import { KoboMascot } from "@/components/mascot/kobo-mascot";
import { DuoButton } from "@/components/ui/duo-button";

/** Shown when a page throws. Keeps the user in the app with a way forward. */
export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error("[ui] page error", { message: error.message, digest: error.digest });
  }, [error]);

  return (
    <main className="flex min-h-[70dvh] flex-col items-center justify-center bg-canvas px-4 py-16 text-center">
      <KoboMascot mood="sad" size="lg" speech="oops, something broke on my side." />
      <h1 className="mt-6 text-2xl font-extrabold lowercase text-ink">
        that didn&apos;t load properly
      </h1>
      <p className="mt-2 max-w-sm text-sm lowercase text-ink/70">
        your progress is safe. try again, or head back home.
      </p>
      <div className="mt-6 flex w-full max-w-xs flex-col gap-2.5">
        <DuoButton variant="success" fullWidth onClick={() => unstable_retry()}>
          try again
        </DuoButton>
        <DuoButton href="/dashboard" variant="ghost" fullWidth>
          go to home
        </DuoButton>
      </div>
    </main>
  );
}
