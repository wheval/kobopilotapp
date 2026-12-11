import { NextResponse } from "next/server";

import { isCrossSite } from "@/lib/ai/usage-guard";
import { getSessionUser } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { snapshotSchema } from "@/lib/sync/snapshot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Largest accepted snapshot body; a full progress + 500-trade portfolio is far below this. */
const MAX_BODY_BYTES = 256 * 1024;

/** The signed-in user's saved snapshot, or `{ snapshot: null }` if nothing is saved yet. */
export async function GET(req: Request) {
  const user = await getSessionUser(req.headers);
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { rows } = await getPool().query<{
    progress: unknown;
    trading: unknown;
    updated_at: Date;
  }>("select progress, trading, updated_at from user_progress where user_id = $1", [user.id]);

  const row = rows[0];
  if (!row) return NextResponse.json({ snapshot: null });

  const parsed = snapshotSchema.safeParse({ progress: row.progress, trading: row.trading });
  return NextResponse.json({
    snapshot: parsed.success ? parsed.data : null,
    updatedAt: row.updated_at.toISOString(),
  });
}

/** Save the signed-in user's snapshot (the client sends an already-merged copy). */
export async function PUT(req: Request) {
  if (isCrossSite(req.headers)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const user = await getSessionUser(req.headers);
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Snapshot too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = snapshotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid snapshot." }, { status: 400 });
  }

  await getPool().query(
    `insert into user_progress (user_id, progress, trading, updated_at)
     values ($1, $2, $3, now())
     on conflict (user_id) do update
       set progress = excluded.progress, trading = excluded.trading, updated_at = now()`,
    [user.id, JSON.stringify(parsed.data.progress), JSON.stringify(parsed.data.trading)]
  );
  return NextResponse.json({ ok: true });
}
