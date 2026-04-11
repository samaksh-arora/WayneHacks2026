-- =============================================
-- Sudsly — Full Database Schema
-- =============================================

-- Enum: user roles
create type user_role as enum ('customer', 'driver', 'admin');

-- Enum: order status lifecycle
create type order_status as enum (
  'scheduled',
  'picked_up',
  'at_laundromat',
  'out_for_delivery',
  'delivered',
  'cancelled'
);

-- =============================================
-- Profiles (extends Supabase auth.users)
-- =============================================
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  phone text,
  role user_role not null default 'customer',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- Orders
-- =============================================
create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references profiles (id),
  driver_id uuid references profiles (id),
  status order_status not null default 'scheduled',
  pickup_address text not null,
  delivery_address text not null,
  pickup_time timestamptz not null,
  special_instructions text,
  total_cents integer, -- price in cents
  qr_code_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- Order Status History (powers realtime tracking)
-- =============================================
create table order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  status order_status not null,
  changed_by uuid not null references profiles (id),
  note text,
  created_at timestamptz not null default now()
);

-- =============================================
-- Indexes
-- =============================================
create index idx_orders_customer on orders (customer_id);
create index idx_orders_driver on orders (driver_id);
create index idx_orders_status on orders (status);
create index idx_status_history_order on order_status_history (order_id);

-- =============================================
-- Enable Realtime on key tables
-- =============================================
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table order_status_history;

-- =============================================
-- Row Level Security
-- =============================================

-- Profiles
alter table profiles enable row level security;

create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Admins can view all profiles"
  on profiles for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Orders
alter table orders enable row level security;

create policy "Customers see own orders"
  on orders for select using (auth.uid() = customer_id);

create policy "Drivers see assigned orders"
  on orders for select using (auth.uid() = driver_id);

create policy "Admins see all orders"
  on orders for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Customers can create orders"
  on orders for insert with check (auth.uid() = customer_id);

create policy "Drivers can update assigned orders"
  on orders for update using (auth.uid() = driver_id);

create policy "Admins can update any order"
  on orders for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Order Status History
alter table order_status_history enable row level security;

create policy "Customers see own order history"
  on order_status_history for select using (
    exists (select 1 from orders where orders.id = order_id and orders.customer_id = auth.uid())
  );

create policy "Drivers see assigned order history"
  on order_status_history for select using (
    exists (select 1 from orders where orders.id = order_id and orders.driver_id = auth.uid())
  );

create policy "Admins see all history"
  on order_status_history for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Drivers can insert status updates"
  on order_status_history for insert with check (
    exists (select 1 from orders where orders.id = order_id and orders.driver_id = auth.uid())
  );

create policy "Admins can insert status updates"
  on order_status_history for insert with check (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- =============================================
-- Missing RLS policies (run these in Supabase SQL editor)
-- =============================================

-- Drivers need to see unassigned scheduled orders so they can claim them.
-- Without this, the .or(`driver_id.eq.${uid},status.eq.scheduled`) in
-- useOrders only returns already-assigned orders.
create policy "Drivers see unassigned scheduled orders"
  on orders for select using (status = 'scheduled' and driver_id is null);

-- Drivers need to UPDATE an unassigned order to claim it (set driver_id).
-- The existing "Drivers can update assigned orders" policy only covers rows
-- where driver_id already equals the driver — it can't cover the claim step.
create policy "Drivers can claim unassigned scheduled orders"
  on orders for update using (status = 'scheduled' and driver_id is null);

-- =============================================
-- Updated-at trigger
-- =============================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

create trigger orders_updated_at
  before update on orders
  for each row execute function set_updated_at();
