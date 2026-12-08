-- =============================================
-- Migration 001: Production Ready
-- Run this entire file in the Supabase SQL Editor (after schema.sql).
-- Safe to re-run: policies are dropped before being recreated.
-- =============================================

-- 1. Missing RLS policies: drivers claiming unassigned orders
drop policy if exists "Drivers see unassigned scheduled orders" on orders;
create policy "Drivers see unassigned scheduled orders"
  on orders for select using (status = 'scheduled' and driver_id is null);

drop policy if exists "Drivers can claim unassigned scheduled orders" on orders;
create policy "Drivers can claim unassigned scheduled orders"
  on orders for update using (status = 'scheduled' and driver_id is null);

-- 2. Add missing columns to orders (fields sent by frontend but never stored)
alter table orders
  add column if not exists weight_lbs numeric,
  add column if not exists tier text,
  add column if not exists is_rush boolean not null default false,
  add column if not exists payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  add column if not exists stripe_payment_intent_id text unique;

-- 3. Add address to profiles
alter table profiles
  add column if not exists address text;

-- 4. Reviews table
create table if not exists reviews (
  id           uuid        primary key default gen_random_uuid(),
  order_id     uuid        not null references orders (id) on delete cascade,
  reviewer_id  uuid        not null references profiles (id),
  reviewee_id  uuid        not null references profiles (id),
  reviewer_role user_role  not null,
  rating       integer     not null check (rating between 1 and 5),
  comment      text,
  repeat_driver boolean    not null default false,
  created_at   timestamptz not null default now(),
  unique (order_id, reviewer_id)
);

create index if not exists idx_reviews_reviewee on reviews (reviewee_id);
create index if not exists idx_reviews_order    on reviews (order_id);

alter table reviews enable row level security;

-- Customers can review the driver on a delivered order they own
drop policy if exists "Customers can insert reviews" on reviews;
create policy "Customers can insert reviews"
  on reviews for insert with check (
    auth.uid() = reviewer_id
    and reviewer_role = 'customer'
    and exists (
      select 1 from orders
      where orders.id = order_id
        and orders.customer_id = auth.uid()
        and orders.status = 'delivered'
    )
  );

-- Drivers can review customers on orders they drove (future UI)
drop policy if exists "Drivers can insert reviews" on reviews;
create policy "Drivers can insert reviews"
  on reviews for insert with check (
    auth.uid() = reviewer_id
    and reviewer_role = 'driver'
    and exists (
      select 1 from orders
      where orders.id = order_id
        and orders.driver_id = auth.uid()
        and orders.status = 'delivered'
    )
  );

-- Users can see reviews written about them
drop policy if exists "Users see reviews about them" on reviews;
create policy "Users see reviews about them"
  on reviews for select using (auth.uid() = reviewee_id);

-- Reviewers can see reviews they submitted
drop policy if exists "Reviewers see own reviews" on reviews;
create policy "Reviewers see own reviews"
  on reviews for select using (auth.uid() = reviewer_id);

-- Admins see everything
drop policy if exists "Admins see all reviews" on reviews;
create policy "Admins see all reviews"
  on reviews for select using (get_my_role() = 'admin');
