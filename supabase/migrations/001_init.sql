-- ADEGSO ORIENTAL — schéma initial Supabase
-- À exécuter dans le SQL Editor du projet Supabase.

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz default now()
);

create table if not exists user_roles (
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('customer', 'admin')),
  primary key (user_id, role)
);

create table if not exists brand_identities (
  id text primary key,
  name text not null
);

create table if not exists manufacturers (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_fr text not null,
  name_ar text not null,
  description_fr text,
  description_ar text
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sku text unique not null,
  name_fr text not null,
  name_ar text not null,
  description_fr text,
  description_ar text,
  price numeric(12,2) not null,
  compare_at_price numeric(12,2),
  universe text not null check (universe in ('adegso', 'qawi')),
  manufacturer_id uuid references manufacturers(id),
  category_id uuid references categories(id),
  stock integer not null default 0,
  status text not null default 'draft',
  is_new boolean default false,
  is_popular boolean default false,
  is_promo boolean default false,
  created_at timestamptz default now()
);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  url text not null,
  sort_order integer default 0
);

create table if not exists product_attributes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  label_fr text not null,
  label_ar text not null,
  value_fr text not null,
  value_ar text not null
);

create table if not exists addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  postal_code text,
  is_default boolean default false
);

create table if not exists carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid references carts(id) on delete cascade,
  product_id uuid references products(id),
  quantity integer not null
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  tracking_token text unique not null,
  user_id uuid references auth.users(id),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  shipping_city text not null,
  shipping_address text not null,
  postal_code text,
  subtotal numeric(12,2) not null,
  discount_amount numeric(12,2) default 0,
  delivery_fee numeric(12,2),
  total_amount numeric(12,2) not null,
  currency text not null default 'MAD',
  payment_method text not null default 'cod',
  payment_status text not null default 'pending',
  order_status text not null default 'pending',
  order_source text not null default 'web',
  customer_note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  sku text not null,
  name_fr text not null,
  name_ar text not null,
  unit_price numeric(12,2) not null,
  quantity integer not null
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  method text not null,
  status text not null,
  amount numeric(12,2) not null
);

create table if not exists deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  status text not null default 'pending',
  carrier text,
  tracking_number text,
  shipped_at timestamptz,
  delivered_at timestamptz
);

create table if not exists shipping_zones (
  id uuid primary key default gen_random_uuid(),
  name_fr text not null,
  name_ar text not null,
  type text not null,
  match_value text not null
);

create table if not exists shipping_rates (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references shipping_zones(id) on delete cascade,
  amount numeric(12,2) not null,
  min_weight_kg numeric(12,2),
  max_weight_kg numeric(12,2),
  free_above_amount numeric(12,2)
);

create table if not exists stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id),
  delta integer not null,
  reason text,
  created_at timestamptz default now()
);

create table if not exists promotions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id),
  label_fr text,
  label_ar text,
  starts_at timestamptz,
  ends_at timestamptz
);

create table if not exists order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz default now()
);

create table if not exists store_settings (
  key text primary key,
  value text not null
);

create table if not exists admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  details text,
  created_at timestamptz default now()
);

insert into store_settings(key, value) values
  ('store_name', 'ADEGSO ORIENTAL'),
  ('store_city', 'Oujda'),
  ('store_country', 'Maroc'),
  ('currency', 'MAD'),
  ('whatsapp_phone', '212616111376'),
  ('whatsapp_url', 'https://wa.me/212616111376'),
  ('shipping_scope', 'national'),
  ('guest_checkout_enabled', 'true')
on conflict (key) do nothing;

alter table orders enable row level security;
alter table order_items enable row level security;
alter table profiles enable row level security;
alter table addresses enable row level security;

create policy "Users read own profile" on profiles for select using (auth.uid() = id);
create policy "Users read own addresses" on addresses for select using (auth.uid() = user_id);
create policy "Users read own orders" on orders for select using (auth.uid() = user_id);
