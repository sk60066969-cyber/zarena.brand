-- =====================================================================
--  ZARENA — database schema
--  Run this once in Supabase: Dashboard -> SQL Editor -> New query -> Run
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
--  Enums
-- ---------------------------------------------------------------------
do $$ begin
  create type order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type review_status as enum ('pending','approved','rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type coupon_type as enum ('percent','fixed');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
--  profiles  (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  address     text,
  city        text,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Create a profile row automatically whenever someone registers.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Admin check. SECURITY DEFINER so it bypasses RLS on profiles and cannot recurse.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------------
--  store_settings  (single row — delivery rules live server-side)
-- ---------------------------------------------------------------------
create table if not exists public.store_settings (
  id                 int primary key default 1,
  delivery_charge    numeric(10,2) not null default 250,
  free_delivery_over numeric(10,2) not null default 5000,
  constraint single_row check (id = 1)
);
insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
--  categories
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
--  products
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  sku               text not null unique,
  title             text not null,
  slug              text not null unique,
  description       text,
  fabric            text,
  components        text,                      -- e.g. 'Shirt, Dupatta, Trouser'
  piece_count       int  not null default 3 check (piece_count between 1 and 5),
  colour            text,
  category_id       uuid references public.categories(id) on delete set null,
  price             numeric(10,2) not null check (price >= 0),
  compare_at_price  numeric(10,2) check (compare_at_price >= 0),
  stock             int not null default 0 check (stock >= 0),
  is_active         boolean not null default true,
  is_new            boolean not null default false,
  is_featured       boolean not null default false,
  is_luxury         boolean not null default false,
  rating_avg        numeric(3,2) not null default 0,
  rating_count      int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_active_idx   on public.products(is_active);
create index if not exists products_slug_idx     on public.products(slug);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
--  product_images
-- ---------------------------------------------------------------------
create table if not exists public.product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url        text not null,
  alt        text,
  sort_order int not null default 0
);
create index if not exists product_images_product_idx on public.product_images(product_id);

-- ---------------------------------------------------------------------
--  coupons
-- ---------------------------------------------------------------------
create table if not exists public.coupons (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,
  type       coupon_type not null default 'percent',
  value      numeric(10,2) not null check (value > 0),
  min_order  numeric(10,2) not null default 0,
  max_uses   int,
  used_count int not null default 0,
  expires_at timestamptz,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
--  orders
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_number    text not null unique default ('ZRN-' || nextval('public.order_number_seq')),
  user_id         uuid references auth.users(id) on delete set null,
  customer_name   text not null,
  phone           text not null,
  address         text not null,
  city            text not null,
  notes           text,
  subtotal        numeric(10,2) not null,
  delivery_charge numeric(10,2) not null default 0,
  discount        numeric(10,2) not null default 0,
  total           numeric(10,2) not null,
  coupon_code     text,
  payment_method  text not null default 'cod',
  status          order_status not null default 'pending',
  tracking_note   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id);

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
--  order_items   (price + title are snapshotted at purchase time)
-- ---------------------------------------------------------------------
create table if not exists public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  title      text not null,
  sku        text,
  image_url  text,
  unit_price numeric(10,2) not null,
  quantity   int not null check (quantity > 0),
  line_total numeric(10,2) not null
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------------------------------------------------------------------
--  reviews
-- ---------------------------------------------------------------------
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  order_id    uuid references public.orders(id) on delete set null,
  author_name text,
  rating      int not null check (rating between 1 and 5),
  title       text,
  body        text,
  image_url   text,
  is_verified boolean not null default false,
  status      review_status not null default 'pending',
  created_at  timestamptz not null default now(),
  unique (product_id, user_id)
);
create index if not exists reviews_product_idx on public.reviews(product_id, status);

-- Has this user actually received this product? Drives the "Verified Purchase" badge.
create or replace function public.has_purchased(p_user uuid, p_product uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.product_id = p_product
      and o.user_id = p_user
      and o.status in ('shipped','delivered')
  );
$$;

create or replace function public.mark_review_verified()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.is_verified := public.has_purchased(new.user_id, new.product_id);
  return new;
end $$;

drop trigger if exists reviews_verify on public.reviews;
create trigger reviews_verify before insert or update of product_id, user_id on public.reviews
  for each row execute function public.mark_review_verified();

-- Keep products.rating_avg / rating_count in step with APPROVED reviews only.
create or replace function public.refresh_product_rating()
returns trigger language plpgsql security definer set search_path = public as $$
declare pid uuid := coalesce(new.product_id, old.product_id);
begin
  update public.products p set
    rating_avg = coalesce((select round(avg(r.rating)::numeric, 2) from public.reviews r
                           where r.product_id = pid and r.status = 'approved'), 0),
    rating_count = (select count(*) from public.reviews r
                    where r.product_id = pid and r.status = 'approved')
  where p.id = pid;
  return null;
end $$;

drop trigger if exists reviews_rating_sync on public.reviews;
create trigger reviews_rating_sync after insert or update or delete on public.reviews
  for each row execute function public.refresh_product_rating();

-- ---------------------------------------------------------------------
--  wishlists
-- ---------------------------------------------------------------------
create table if not exists public.wishlists (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index if not exists wishlists_user_idx on public.wishlists(user_id);
