-- App tables (Better Auth creates its own: "user", "session", "account",
-- "verification", "rateLimit"). Safe to run repeatedly.

-- One row per account: the learner's synced progress and play portfolio.
create table if not exists user_progress (
  user_id    text primary key references "user"(id) on delete cascade,
  progress   jsonb not null default '{}'::jsonb,
  trading    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Expiring counters shared by every server instance (AI daily caps).
create table if not exists usage_counter (
  key        text primary key,
  count      integer not null default 0,
  expires_at timestamptz not null
);

create index if not exists usage_counter_expires_at_idx on usage_counter (expires_at);
