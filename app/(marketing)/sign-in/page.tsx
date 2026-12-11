import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <main className="flex min-h-[calc(100dvh-8rem)] items-center justify-center bg-canvas px-4 py-14">
      <div className="w-full max-w-sm rounded-[28px] border-2 border-b-[6px] border-hairline-strong bg-paper p-6 sm:p-8">
        <Suspense>
          <AuthForm mode="sign-in" />
        </Suspense>
      </div>
    </main>
  );
}
