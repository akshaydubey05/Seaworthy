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
  id                  text primary key,
  email               text,
  billing_customer_id text unique,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- One row per billing subscription, keyed by user. `status` mirrors the
-- payment provider (Dodo Payments) status.
create table if not exists subscriptions (
  user_id                 text primary key references users(id) on delete cascade,
  billing_subscription_id text unique,
  billing_customer_id     text,
  status                  text not null,
  product_id              text,
  current_period_end      timestamptz,
  cancel_at_period_end    boolean not null default false,
  updated_at              timestamptz not null default now()
);

-- Rename the Stripe-era columns in place so existing databases keep their
-- rows. New databases already have the new names and skip these branches.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = current_schema()
      and table_name = 'users'
      and column_name = 'stripe_customer_id'
  ) then
    alter table users rename column stripe_customer_id to billing_customer_id;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = current_schema()
      and table_name = 'subscriptions'
      and column_name = 'stripe_subscription_id'
  ) then
    alter table subscriptions rename column stripe_subscription_id to billing_subscription_id;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = current_schema()
      and table_name = 'subscriptions'
      and column_name = 'stripe_customer_id'
  ) then
    alter table subscriptions rename column stripe_customer_id to billing_customer_id;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = current_schema()
      and table_name = 'subscriptions'
      and column_name = 'price_id'
  ) then
    alter table subscriptions rename column price_id to product_id;
  end if;
end $$;

alter table users add column if not exists billing_customer_id text unique;
alter table subscriptions add column if not exists billing_subscription_id text;
alter table subscriptions add column if not exists billing_customer_id text;
alter table subscriptions add column if not exists product_id text;

drop index if exists subscriptions_customer_idx;
create index if not exists subscriptions_billing_customer_idx on subscriptions (billing_customer_id);

-- Webhook idempotency: the provider may deliver the same event more than once.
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
