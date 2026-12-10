import { toNextJsHandler } from "better-auth/next-js";

import { accountsEnabled, getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

const disabled = () =>
  Response.json({ error: "Accounts are not enabled." }, { status: 404 });

export async function GET(req: Request) {
  if (!accountsEnabled()) return disabled();
  return toNextJsHandler(getAuth()).GET(req);
}

export async function POST(req: Request) {
  if (!accountsEnabled()) return disabled();
  return toNextJsHandler(getAuth()).POST(req);
}
