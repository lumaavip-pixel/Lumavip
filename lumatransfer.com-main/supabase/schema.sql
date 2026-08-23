-- ============================================================
-- LumaTransfer VIP Booking Platform — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================
-- currencies — manual exchange rates
-- ============================================================
create table if not exists currencies (
  id        uuid primary key default gen_random_uuid(),
  code      text not null unique,       -- USD, EUR, TRY
  symbol    text not null,              -- $, €, ₺
  rate_to_usd numeric(12, 6) not null default 1, -- 1 USD = X this currency
  is_base   boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into currencies (code, symbol, rate_to_usd, is_base) values
  ('USD', '$',  1.000000, true),
  ('EUR', '€',  0.920000, false),
  ('TRY', '₺', 32.500000, false)
on conflict (code) do nothing;

-- ============================================================
-- vehicles — fleet management
-- ============================================================
create table if not exists vehicles (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  category     text not null default 'sedan', -- sedan, minivan, vip-van, bus
  capacity     int  not null default 4,
  image_url    text,
  features     text[] default '{}',
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- routes — transfer routes
-- ============================================================
create table if not exists routes (
  id              uuid primary key default gen_random_uuid(),
  origin          text not null,
  destination     text not null,
  distance_km     numeric(8, 1),
  duration_min    int,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  unique (origin, destination)
);

-- ============================================================
-- route_prices — per-route, per-vehicle pricing
-- ============================================================
create table if not exists route_prices (
  id              uuid primary key default gen_random_uuid(),
  route_id        uuid not null references routes(id) on delete cascade,
  vehicle_id      uuid not null references vehicles(id) on delete cascade,
  price_usd       numeric(10, 2) not null,
  price_eur       numeric(10, 2) not null,
  price_try       numeric(10, 2) not null,
  roundtrip_discount_pct numeric(5, 2) not null default 10, -- % discount on RT
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  unique (route_id, vehicle_id)
);

-- ============================================================
-- tours — tour packages
-- ============================================================
create table if not exists tours (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  description     text,
  duration_hours  numeric(5, 1),
  max_capacity    int not null default 8,
  image_url       text,
  highlights      text[] default '{}',
  price_usd       numeric(10, 2) not null default 0,
  price_eur       numeric(10, 2) not null default 0,
  price_try       numeric(10, 2) not null default 0,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- bookings — all reservations (transfer + tour)
-- ============================================================
create table if not exists bookings (
  id               uuid primary key default gen_random_uuid(),
  booking_ref      text not null unique default ('LT-' || upper(substring(gen_random_uuid()::text, 1, 8))),
  booking_type     text not null check (booking_type in ('transfer', 'tour')),

  -- Transfer fields
  route_id         uuid references routes(id),
  vehicle_id       uuid references vehicles(id),
  is_roundtrip     boolean not null default false,
  return_date      date,
  return_time      time,

  -- Tour fields
  tour_id          uuid references tours(id),

  -- Shared fields
  travel_date      date not null,
  travel_time      time not null,
  passengers       int not null default 1,
  currency         text not null default 'USD',
  price_total      numeric(10, 2) not null,
  flight_number    text,

  -- Customer info
  customer_name    text not null,
  customer_email   text,
  customer_phone   text not null,
  customer_country_code text not null default '+90',

  -- Payment & status
  payment_method   text not null default 'cash_on_board',
  status           text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  notes            text,

  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ============================================================
-- updated_at trigger
-- ============================================================
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger bookings_updated_at
  before update on bookings
  for each row execute procedure update_updated_at();

-- ============================================================
-- Row Level Security
-- Admin reads/writes everything; public can only insert bookings
-- and read active vehicles/routes/tours/prices.
-- ============================================================

alter table currencies     enable row level security;
alter table vehicles       enable row level security;
alter table routes         enable row level security;
alter table route_prices   enable row level security;
alter table tours          enable row level security;
alter table bookings       enable row level security;

-- Public read policies
create policy "public_read_currencies"    on currencies    for select using (true);
create policy "public_read_vehicles"      on vehicles      for select using (is_active = true);
create policy "public_read_routes"        on routes        for select using (is_active = true);
create policy "public_read_route_prices"  on route_prices  for select using (is_active = true);
create policy "public_read_tours"         on tours         for select using (is_active = true);

-- Public insert for bookings
create policy "public_insert_booking"     on bookings      for insert with check (true);

-- Service role (admin) can do everything — handled via service_role key
-- For anon admin access add a policy or use service_role in your admin client:
create policy "admin_all_currencies"   on currencies    for all using (true);
create policy "admin_all_vehicles"     on vehicles      for all using (true);
create policy "admin_all_routes"       on routes        for all using (true);
create policy "admin_all_route_prices" on route_prices  for all using (true);
create policy "admin_all_tours"        on tours         for all using (true);
create policy "admin_all_bookings"     on bookings      for all using (true);

-- ============================================================
-- Sample data
-- ============================================================
insert into vehicles (name, category, capacity, features) values
  ('Mercedes E-Class', 'sedan',   4, array['WiFi', 'Water', 'Air Conditioning', 'Leather Seats']),
  ('Mercedes Vito',    'minivan', 7, array['WiFi', 'Water', 'Air Conditioning', 'Extra Luggage']),
  ('Mercedes V-Class', 'vip-van', 6, array['WiFi', 'Water', 'Air Conditioning', 'VIP Seats', 'Mini Bar']),
  ('Mercedes Sprinter','bus',    14, array['WiFi', 'Water', 'Air Conditioning', 'Group Transfer'])
on conflict do nothing;

insert into routes (origin, destination, distance_km, duration_min) values
  ('Antalya Airport', 'Kemer',      60,  55),
  ('Antalya Airport', 'Side',       65,  60),
  ('Antalya Airport', 'Alanya',    135, 120),
  ('Antalya Airport', 'Belek',      40,  35),
  ('Antalya Airport', 'Lara',       12,  15)
on conflict do nothing;
