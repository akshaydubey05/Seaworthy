-- Seaworthy production schema (Postgres / Neon / Supabase)
-- Apply with: npm run db:migrate
-- Safe to run repeatedly: every statement is additive and idempotent.

create table if not exists scans (
  receipt_id   text primary key,
  url          text not null,
  score        integer not null check (score between 0 and 100),
  coverage     integer not null check (coverage between 0 and 100),
  checks_run   integer not null,
  checks_total integer not null,
  duration_ms  integer not null,
  findings     jsonb not null default '[]'::jsonb,
  summary      text not null,
  checks       jsonb not null default '[]'::jsonb,
  counts       jsonb not null default '{}'::jsonb,
  meta         jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);

-- Additive migrations for databases created before these columns existed.
alter table scans add column if not exists meta jsonb not null default '{}'::jsonb;
alter table scans add column if not exists user_id text;
alter table scans add column if not exists mode text not null default 'fast';

create index if not exists scans_created_at_idx on scans (created_at desc);
create index if not exists scans_user_id_idx on scans (user_id, created_at desc) where user_id is not null;

-- Accounts. `id` is the Clerk user id (user_...). We store only what the
-- product needs; Clerk remains the source of truth for identity.
create table if not exists users (
  id                 text primary key,
  email              text,
  stripe_customer_id text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- One row per Stripe subscription, keyed by user. `status` mirrors Stripe.
create table if not exists subscriptions (
  user_id                text primary key references users(id) on delete cascade,
  stripe_subscription_id text unique,
  stripe_customer_id     text,
  status                 text not null,
  price_id               text,
  current_period_end     timestamptz,
  cancel_at_period_end   boolean not null default false,
  updated_at             timestamptz not null default now()
);

create index if not exists subscriptions_customer_idx on subscriptions (stripe_customer_id);

-- Webhook idempotency: Stripe may deliver the same event more than once.
create table if not exists billing_events (
  id         text primary key,
  type       text not null,
  created_at timestamptz not null default now()
);

create table if not exists waitlist (
  email      text primary key,
  source     text not null default 'website',
  created_at timestamptz not null default now()
);

create index if not exists waitlist_created_at_idx on waitlist (created_at desc);
