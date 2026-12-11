import Link from "next/link";

import { AppProviders } from "@/components/app/app-providers";
import { AppSidebar, AppTopBar } from "@/components/app/app-shell";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProviders>
      <div className="flex min-h-screen overflow-x-clip bg-canvas">
        <AppSidebar />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col md:pt-0">
          <AppTopBar />
          <main className="app-main-mobile min-w-0 flex-1 overflow-x-hidden p-4 md:p-6 lg:p-8">
            {children}
            <p className="mx-auto mt-10 max-w-2xl text-center text-xs lowercase text-ink/45">
              educational only. not investment advice. play money, no real trades.{" "}
              <Link href="/disclaimer" className="font-bold underline hover:text-ink">
                disclaimer
              </Link>
            </p>
          </main>
        </div>
      </div>
    </AppProviders>
  );
}
