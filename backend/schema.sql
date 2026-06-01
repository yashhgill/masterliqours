-- ================================================================
-- MASTER LIQUORS — SUPABASE SCHEMA
-- Run this in your Supabase project: SQL Editor → New Query → Run
-- ================================================================

-- ── Extensions ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Profiles (extends Supabase auth.users) ──────────────────
create table public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  full_name         text not null,
  email             text not null,
  phone             text,
  role              text not null default 'customer'
                    check (role in ('customer','staff','admin','superadmin')),
  points            integer not null default 0,
  tier              text not null default 'silver'
                    check (tier in ('silver','gold','platinum')),
  assigned_staff_id uuid references public.staff(id),
  referral_used     text,
  created_at        timestamptz not null default now()
);

-- ── Staff ───────────────────────────────────────────────────
create table public.staff (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.profiles(id) on delete cascade,
  referral_code       text not null unique,
  stock_zone          text,                         -- e.g. 'north-kl', 'south-kl'
  active_order_count  integer not null default 0,
  is_available        boolean not null default true,
  created_at          timestamptz not null default now()
);

-- ── Products ────────────────────────────────────────────────
create table public.products (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  category    text not null check (category in ('whisky','vodka','rum','beer','wine','gin','other')),
  price       numeric(10,2) not null,
  volume      text,                                  -- e.g. '700ml', '1L'
  image_url   text,
  stock       integer not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Orders ──────────────────────────────────────────────────
create table public.orders (
  id                 uuid primary key default uuid_generate_v4(),
  order_number       text not null unique,
  customer_id        uuid not null references public.profiles(id),
  staff_id           uuid references public.staff(id),
  items              jsonb not null,                  -- [{product_id, qty, price, name}]
  delivery_address   text not null,
  notes              text,
  subtotal           numeric(10,2) not null,
  product_discount   numeric(10,2) not null default 0,
  shipping_discount  numeric(10,2) not null default 0,
  shipping_fee       numeric(10,2) not null default 15,
  total              numeric(10,2) not null,
  status             text not null default 'pending'
                     check (status in ('pending','pending_assignment','assigned','confirmed','packing','out_for_delivery','delivered','cancelled')),
  payment_status     text not null default 'awaiting_payment'
                     check (payment_status in ('awaiting_payment','paid','refunded')),
  pending_pool       boolean not null default false,  -- true = needs manual admin assignment
  delivered_at       timestamptz,
  created_at         timestamptz not null default now()
);

-- ── Newsletter subscribers ──────────────────────────────────
create table public.newsletter_subscribers (
  id         uuid primary key default uuid_generate_v4(),
  email      text not null unique,
  name       text,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Newsletter logs ─────────────────────────────────────────
create table public.newsletter_logs (
  id          uuid primary key default uuid_generate_v4(),
  subject     text,
  recipients  integer,
  sent_by     uuid references public.profiles(id),
  sent_at     timestamptz not null default now()
);

-- ── Points log ──────────────────────────────────────────────
create table public.points_log (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id),
  order_id    uuid references public.orders(id),
  change      integer not null,                       -- positive = earned, negative = redeemed
  reason      text,
  created_at  timestamptz not null default now()
);

-- ================================================================
-- STORED FUNCTIONS (callable via supabase.rpc)
-- ================================================================

-- Credit points + auto-upgrade tier
create or replace function credit_points(user_id_input uuid, points_input integer)
returns void language plpgsql as $$
declare
  new_points integer;
begin
  update public.profiles
  set    points = points + points_input,
         tier   = case
                    when points + points_input >= 5000 then 'platinum'
                    when points + points_input >= 2000 then 'gold'
                    else 'silver'
                  end
  where  id = user_id_input
  returning points into new_points;

  insert into public.points_log (user_id, change, reason)
  values (user_id_input, points_input, 'order_completion');
end;
$$;

-- Increment staff active order count
create or replace function increment_staff_orders(staff_id_input uuid)
returns void language plpgsql as $$
begin
  update public.staff
  set active_order_count = active_order_count + 1
  where id = staff_id_input;
end;
$$;

-- Decrement staff active order count (call when order delivered/cancelled)
create or replace function decrement_staff_orders(staff_id_input uuid)
returns void language plpgsql as $$
begin
  update public.staff
  set active_order_count = greatest(active_order_count - 1, 0)
  where id = staff_id_input;
end;
$$;

-- ================================================================
-- ROW LEVEL SECURITY
-- ================================================================

alter table public.profiles              enable row level security;
alter table public.staff                 enable row level security;
alter table public.products              enable row level security;
alter table public.orders                enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.points_log            enable row level security;

-- Profiles: users can read/update their own
create policy "Own profile" on public.profiles for all
  using (auth.uid() = id);

-- Products: anyone can read active products
create policy "Public products" on public.products for select
  using (active = true);

-- Orders: customers see own, staff see assigned
create policy "Own orders" on public.orders for select
  using (
    customer_id = auth.uid() or
    staff_id in (select id from public.staff where user_id = auth.uid())
  );

-- ================================================================
-- SEED: Initial staff referral codes (run after adding staff users)
-- ================================================================
-- Example (replace user_id with real profile UUIDs after staff signup):
--
-- insert into public.staff (user_id, referral_code, stock_zone)
-- values
--   ('<staff1-user-id>', 'ML-A1', 'north-kl'),
--   ('<staff2-user-id>', 'ML-B2', 'south-kl'),
--   ('<staff3-user-id>', 'ML-C3', 'east-kl'),
--   ('<staff4-user-id>', 'ML-D4', 'west-kl');
