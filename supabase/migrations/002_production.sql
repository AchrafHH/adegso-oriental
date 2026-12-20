-- ADEGSO ORIENTAL — schéma production aligné sur l'application
-- À exécuter dans le SQL Editor d'un projet Supabase neuf.
-- Si 001_init.sql a déjà été exécuté, utiliser un projet vide ou adapter les types d'identifiants.

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  created_at timestamptz default now()
);

create table if not exists user_roles (
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('customer', 'admin')),
  primary key (user_id, role)
);

create table if not exists manufacturers (
  id text primary key,
  name text not null
);

create table if not exists categories (
  id text primary key,
  slug text unique not null,
  name_fr text not null,
  name_ar text not null,
  description_fr text,
  description_ar text
);

create table if not exists products (
  id text primary key,
  slug text unique not null,
  sku text unique not null,
  name_fr text not null,
  name_ar text not null,
  description_fr text,
  description_ar text,
  price numeric(12,2) not null,
  compare_at_price numeric(12,2),
  universe text not null check (universe in ('adegso', 'qawi')),
  manufacturer text not null,
  category_id text references categories(id),
  stock integer not null default 0,
  status text not null default 'draft',
  is_new boolean default false,
  is_popular boolean default false,
  is_promo boolean default false,
  image_url text,
  attributes jsonb not null default '{"fr":{},"ar":{}}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists addresses (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  postal_code text,
  is_default boolean default false
);

create table if not exists orders (
  id text primary key,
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
  delivery_fee_confirmed boolean not null default false,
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
  id text primary key,
  order_id text references orders(id) on delete cascade,
  product_id text references products(id),
  sku text not null,
  name_fr text not null,
  name_ar text not null,
  unit_price numeric(12,2) not null,
  quantity integer not null,
  line_total numeric(12,2) not null
);

create table if not exists deliveries (
  id text primary key,
  order_id text references orders(id) on delete cascade,
  status text not null default 'pending',
  carrier text,
  tracking_number text,
  shipped_at timestamptz,
  delivered_at timestamptz
);

create table if not exists shipping_zones (
  id text primary key,
  name_fr text not null,
  name_ar text not null,
  type text not null,
  match_value text not null
);

create table if not exists shipping_rates (
  id text primary key,
  zone_id text references shipping_zones(id) on delete cascade,
  amount numeric(12,2) not null
);

create table if not exists stock_movements (
  id text primary key,
  product_id text references products(id),
  delta integer not null,
  reason text,
  created_at timestamptz default now()
);

create table if not exists order_status_history (
  id text primary key,
  order_id text references orders(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz default now()
);

create table if not exists store_settings (
  key text primary key,
  value text not null
);

create table if not exists admin_activity_logs (
  id text primary key,
  actor_id text,
  action text not null,
  details text,
  created_at timestamptz default now()
);

create sequence if not exists order_number_seq start 1;

insert into store_settings(key, value) values
  ('store_name', 'ADEGSO ORIENTAL'),
  ('store_city', 'Oujda'),
  ('store_country', 'Maroc'),
  ('currency', 'MAD'),
  ('whatsapp_phone', '212616111376'),
  ('whatsapp_url', 'https://wa.me/212616111376'),
  ('shipping_scope', 'national'),
  ('guest_checkout_enabled', 'true'),
  ('free_shipping_min_amount', '')
on conflict (key) do nothing;

insert into manufacturers(id, name) values
  ('adegso', 'ADEGSO'),
  ('qawi', 'QAWI')
on conflict (id) do nothing;

insert into categories(id, slug, name_fr, name_ar, description_fr, description_ar) values
  ('bricolage', 'bricolage', 'Bricolage', 'الإصلاح', 'Matériel pour les travaux du quotidien.', 'معدات للأشغال اليومية.'),
  ('outillage-manuel', 'outillage-manuel', 'Outillage manuel', 'أدوات يدوية', 'Pinces, clés, tournevis et outils d''atelier.', 'كماشات ومفاتيح ومفكات وأدوات الورشة.'),
  ('outillage-electrique', 'outillage-electrique', 'Outillage électrique', 'أدوات كهربائية', 'Perceuses, meuleuses et machines portatives.', 'مثاقب ومجلخات وآلات محمولة.'),
  ('outillage-professionnel', 'outillage-professionnel', 'Outillage professionnel', 'أدوات مهنية', 'Équipements pour artisans et chantiers.', 'معدات للحرفيين والأوراش.'),
  ('pompage', 'pompage', 'Pompage', 'الضخ', 'Matériel de pompage pour l''eau et l''irrigation.', 'معدات ضخ الماء والري.'),
  ('pompes', 'pompes-a-eau', 'Pompes à eau', 'مضخات الماء', 'Pompes de surface et pompes immergées.', 'مضخات سطحية ومضخات غاطسة.'),
  ('agricole', 'materiel-agricole', 'Matériel agricole', 'معدات فلاحية', 'Équipements pour l''exploitation agricole.', 'معدات للمستثمرة الفلاحية.'),
  ('irrigation', 'irrigation', 'Irrigation', 'الري', 'Accessoires et kits d''irrigation.', 'لوازم وأطقم الري.'),
  ('accessoires', 'accessoires', 'Accessoires', 'لوازم', 'Consommables et accessoires techniques.', 'مستهلكات ولوازم تقنية.'),
  ('industriel', 'equipements-industriels', 'Équipements industriels', 'معدات صناعية', 'Matériel technique pour l''industrie.', 'معدات تقنية للصناعة.')
on conflict (id) do nothing;

insert into shipping_zones(id, name_fr, name_ar, type, match_value) values
  ('national', 'Maroc', 'المغرب', 'national', 'MA'),
  ('oujda', 'Oujda', 'وجدة', 'city', 'Oujda'),
  ('nador', 'Nador', 'الناظور', 'city', 'Nador'),
  ('berkane', 'Berkane', 'بركان', 'city', 'Berkane'),
  ('fes', 'Fès', 'فاس', 'city', 'Fès'),
  ('rabat', 'Rabat', 'الرباط', 'city', 'Rabat'),
  ('casablanca', 'Casablanca', 'الدار البيضاء', 'city', 'Casablanca'),
  ('tanger', 'Tanger', 'طنجة', 'city', 'Tanger'),
  ('marrakech', 'Marrakech', 'مراكش', 'city', 'Marrakech'),
  ('agadir', 'Agadir', 'أكادير', 'city', 'Agadir'),
  ('meknes', 'Meknès', 'مكناس', 'city', 'Meknès'),
  ('tetouan', 'Tétouan', 'تطوان', 'city', 'Tétouan')
on conflict (id) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;

  insert into user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.admin_exists()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from user_roles where role = 'admin');
$$;

create or replace function public.bootstrap_admin(p_full_name text, p_phone text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if exists (select 1 from user_roles where role = 'admin') then
    raise exception 'ADMIN_EXISTS';
  end if;

  insert into profiles (id, email, full_name, phone)
  values (auth.uid(), auth.jwt()->>'email', p_full_name, p_phone)
  on conflict (id) do update set full_name = excluded.full_name, phone = excluded.phone;

  insert into user_roles (user_id, role)
  values (auth.uid(), 'admin')
  on conflict do nothing;
end;
$$;

create or replace function public.create_store_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  product_row products%rowtype;
  qty integer;
  subtotal numeric(12,2) := 0;
  discount_amount numeric(12,2) := 0;
  delivery_fee numeric(12,2);
  fee_confirmed boolean := false;
  free_from text;
  city_zone shipping_zones%rowtype;
  rate_row shipping_rates%rowtype;
  order_id text := 'ord-' || gen_random_uuid()::text;
  delivery_id text := 'dlv-' || gen_random_uuid()::text;
  order_number text;
  tracking_token text := encode(gen_random_bytes(24), 'hex');
  seq integer;
  result jsonb;
begin
  if payload->'items' is null or jsonb_array_length(payload->'items') = 0 then
    raise exception 'EMPTY_CART';
  end if;

  for item in select * from jsonb_array_elements(payload->'items')
  loop
    qty := greatest(1, coalesce((item->>'quantity')::int, 1));
    select * into product_row from products where id = item->>'product_id' for update;
    if not found or product_row.status <> 'published' then
      raise exception 'PRODUCT_UNAVAILABLE';
    end if;
    if product_row.stock < qty then
      raise exception 'STOCK';
    end if;
    subtotal := subtotal + product_row.price * qty;
    discount_amount := discount_amount + greatest(0, coalesce(product_row.compare_at_price, product_row.price) - product_row.price) * qty;
  end loop;

  select value into free_from from store_settings where key = 'free_shipping_min_amount';
  if free_from is not null and free_from <> '' and subtotal >= free_from::numeric then
    delivery_fee := 0;
    fee_confirmed := true;
  else
    select * into city_zone
    from shipping_zones
    where type = 'city'
      and (
        lower(match_value) = lower(trim(payload->>'shipping_city'))
        or lower(name_fr) = lower(trim(payload->>'shipping_city'))
        or lower(name_ar) = lower(trim(payload->>'shipping_city'))
      )
    limit 1;

    if found then
      select * into rate_row from shipping_rates where zone_id = city_zone.id limit 1;
    end if;

    if rate_row.id is null then
      select * into rate_row
      from shipping_rates
      where zone_id = 'national'
      limit 1;
    end if;

    if rate_row.id is not null then
      delivery_fee := rate_row.amount;
      fee_confirmed := true;
    else
      delivery_fee := null;
      fee_confirmed := false;
    end if;
  end if;

  seq := nextval('order_number_seq');
  order_number := 'ADG-2026-' || lpad(seq::text, 4, '0');

  insert into orders (
    id, order_number, tracking_token, user_id, customer_name, customer_phone, customer_email,
    shipping_city, shipping_address, postal_code, subtotal, discount_amount, delivery_fee,
    delivery_fee_confirmed, total_amount, payment_method, payment_status, order_status,
    order_source, customer_note
  ) values (
    order_id,
    order_number,
    tracking_token,
    auth.uid(),
    payload->>'customer_name',
    payload->>'customer_phone',
    nullif(payload->>'customer_email', ''),
    payload->>'shipping_city',
    payload->>'shipping_address',
    payload->>'postal_code',
    subtotal,
    discount_amount,
    delivery_fee,
    fee_confirmed,
    subtotal + coalesce(delivery_fee, 0),
    'cod',
    'pending',
    'pending',
    coalesce(payload->>'order_source', 'web'),
    payload->>'customer_note'
  );

  for item in select * from jsonb_array_elements(payload->'items')
  loop
    qty := greatest(1, coalesce((item->>'quantity')::int, 1));
    select * into product_row from products where id = item->>'product_id';
    insert into order_items (id, order_id, product_id, sku, name_fr, name_ar, unit_price, quantity, line_total)
    values (
      'oit-' || gen_random_uuid()::text,
      order_id,
      product_row.id,
      product_row.sku,
      product_row.name_fr,
      product_row.name_ar,
      product_row.price,
      qty,
      product_row.price * qty
    );
    update products set stock = stock - qty where id = product_row.id;
    insert into stock_movements (id, product_id, delta, reason)
    values ('stk-' || gen_random_uuid()::text, product_row.id, -qty, 'order:' || order_number);
  end loop;

  insert into deliveries (id, order_id, status, carrier, tracking_number)
  values (delivery_id, order_id, 'pending', '', '');

  insert into order_status_history (id, order_id, status, note)
  values ('hst-' || gen_random_uuid()::text, order_id, 'pending', 'created');

  select jsonb_build_object(
    'order', to_jsonb(o),
    'items', coalesce((select jsonb_agg(to_jsonb(i)) from order_items i where i.order_id = o.id), '[]'::jsonb),
    'delivery', (select to_jsonb(d) from deliveries d where d.order_id = o.id)
  )
  into result
  from orders o
  where o.id = order_id;

  return result;
end;
$$;

create or replace function public.get_order_by_token(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'order', to_jsonb(o),
    'items', coalesce((select jsonb_agg(to_jsonb(i)) from order_items i where i.order_id = o.id), '[]'::jsonb),
    'delivery', (select to_jsonb(d) from deliveries d where d.order_id = o.id)
  )
  into result
  from orders o
  where o.tracking_token = p_token;

  return result;
end;
$$;

alter table profiles enable row level security;
alter table user_roles enable row level security;
alter table manufacturers enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table addresses enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table deliveries enable row level security;
alter table shipping_zones enable row level security;
alter table shipping_rates enable row level security;
alter table stock_movements enable row level security;
alter table order_status_history enable row level security;
alter table store_settings enable row level security;
alter table admin_activity_logs enable row level security;

drop policy if exists "Users read own profile" on profiles;
drop policy if exists "profiles_select_own_or_admin" on profiles;
drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_select_own_or_admin" on profiles for select using (auth.uid() = id or public.is_admin());
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

drop policy if exists "roles_select_own_or_admin" on user_roles;
create policy "roles_select_own_or_admin" on user_roles for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "manufacturers_read" on manufacturers;
drop policy if exists "manufacturers_admin" on manufacturers;
create policy "manufacturers_read" on manufacturers for select using (true);
create policy "manufacturers_admin" on manufacturers for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categories_read" on categories;
drop policy if exists "categories_admin" on categories;
create policy "categories_read" on categories for select using (true);
create policy "categories_admin" on categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products_read" on products;
drop policy if exists "products_admin" on products;
create policy "products_read" on products for select using (status = 'published' or public.is_admin());
create policy "products_admin" on products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "zones_read" on shipping_zones;
drop policy if exists "zones_admin" on shipping_zones;
create policy "zones_read" on shipping_zones for select using (true);
create policy "zones_admin" on shipping_zones for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "rates_read" on shipping_rates;
drop policy if exists "rates_admin" on shipping_rates;
create policy "rates_read" on shipping_rates for select using (true);
create policy "rates_admin" on shipping_rates for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "settings_read" on store_settings;
drop policy if exists "settings_admin" on store_settings;
create policy "settings_read" on store_settings for select using (true);
create policy "settings_admin" on store_settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users read own addresses" on addresses;
drop policy if exists "addresses_own" on addresses;
create policy "addresses_own" on addresses for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users read own orders" on orders;
drop policy if exists "orders_select_own_or_admin" on orders;
drop policy if exists "orders_admin_write" on orders;
create policy "orders_select_own_or_admin" on orders for select using (auth.uid() = user_id or public.is_admin());
create policy "orders_admin_write" on orders for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items_select" on order_items;
create policy "order_items_select" on order_items for select using (
  public.is_admin() or exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid())
);

drop policy if exists "deliveries_select" on deliveries;
drop policy if exists "deliveries_admin" on deliveries;
create policy "deliveries_select" on deliveries for select using (
  public.is_admin() or exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid())
);
create policy "deliveries_admin" on deliveries for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "stock_admin" on stock_movements;
create policy "stock_admin" on stock_movements for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "history_select" on order_status_history;
drop policy if exists "history_admin" on order_status_history;
create policy "history_select" on order_status_history for select using (
  public.is_admin() or exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid())
);
create policy "history_admin" on order_status_history for insert with check (public.is_admin());

drop policy if exists "logs_admin" on admin_activity_logs;
create policy "logs_admin" on admin_activity_logs for all using (public.is_admin()) with check (public.is_admin());

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.admin_exists() to anon, authenticated;
grant execute on function public.bootstrap_admin(text, text) to authenticated;
grant execute on function public.create_store_order(jsonb) to anon, authenticated;
grant execute on function public.get_order_by_token(text) to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
drop policy if exists "product_images_admin_write" on storage.objects;

create policy "product_images_public_read"
on storage.objects for select
using (bucket_id = 'product-images');

create policy "product_images_admin_write"
on storage.objects for all
using (bucket_id = 'product-images' and public.is_admin())
with check (bucket_id = 'product-images' and public.is_admin());
