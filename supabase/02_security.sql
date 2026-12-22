-- =====================================================================
--  ZARENA — Row Level Security + server-side business logic
--  Run AFTER 01_schema.sql
-- =====================================================================

alter table public.profiles       enable row level security;
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.coupons        enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.reviews        enable row level security;
alter table public.wishlists      enable row level security;
alter table public.store_settings enable row level security;

-- ---------------------------------------------------------------------
--  profiles — you see and edit only yourself; admins see everyone.
--  Note: is_admin is deliberately NOT self-editable (see trigger below).
-- ---------------------------------------------------------------------
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert
  with check (id = auth.uid());

-- Stop a customer from promoting themselves to admin.
create or replace function public.guard_admin_flag()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.is_admin is distinct from old.is_admin and not public.is_admin() then
    raise exception 'Only an administrator can change admin rights';
  end if;
  return new;
end $$;

drop trigger if exists profiles_guard_admin on public.profiles;
create trigger profiles_guard_admin before update on public.profiles
  for each row execute function public.guard_admin_flag();

-- ---------------------------------------------------------------------
--  Catalogue — world-readable when active, admin-writable.
-- ---------------------------------------------------------------------
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select
  using (is_active or public.is_admin());

drop policy if exists categories_write on public.categories;
create policy categories_write on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_read on public.products;
create policy products_read on public.products for select
  using (is_active or public.is_admin());

drop policy if exists products_write on public.products;
create policy products_write on public.products for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists product_images_read on public.product_images;
create policy product_images_read on public.product_images for select using (true);

drop policy if exists product_images_write on public.product_images;
create policy product_images_write on public.product_images for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_read on public.store_settings;
create policy settings_read on public.store_settings for select using (true);

drop policy if exists settings_write on public.store_settings;
create policy settings_write on public.store_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
--  Coupons — NOT publicly readable. Customers validate a code through
--  validate_coupon() so the full coupon list never leaves the server.
-- ---------------------------------------------------------------------
drop policy if exists coupons_admin on public.coupons;
create policy coupons_admin on public.coupons for all
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.validate_coupon(p_code text, p_subtotal numeric)
returns table (valid boolean, discount numeric, message text)
language plpgsql stable security definer set search_path = public as $$
declare c public.coupons%rowtype;
begin
  select * into c from public.coupons
   where upper(code) = upper(trim(p_code)) and is_active;

  if not found then
    return query select false, 0::numeric, 'That coupon code was not recognised.'; return;
  end if;
  if c.expires_at is not null and c.expires_at < now() then
    return query select false, 0::numeric, 'That coupon has expired.'; return;
  end if;
  if c.max_uses is not null and c.used_count >= c.max_uses then
    return query select false, 0::numeric, 'That coupon has reached its usage limit.'; return;
  end if;
  if p_subtotal < c.min_order then
    return query select false, 0::numeric,
      'This coupon needs a minimum order of PKR ' || trim(to_char(c.min_order,'999,999')) || '.'; return;
  end if;

  return query select true,
    least(case when c.type = 'percent' then round(p_subtotal * c.value / 100, 2) else c.value end, p_subtotal),
    'Coupon applied.';
end $$;

-- ---------------------------------------------------------------------
--  Orders — you see your own; admins see all. Orders are NOT inserted
--  directly from the browser: create_order() recalculates every price.
-- ---------------------------------------------------------------------
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists orders_admin_write on public.orders;
create policy orders_admin_write on public.orders for update
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists orders_admin_delete on public.orders;
create policy orders_admin_delete on public.orders for delete using (public.is_admin());

drop policy if exists order_items_select on public.order_items;
create policy order_items_select on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id
                 and (o.user_id = auth.uid() or public.is_admin())));

-- ---------------------------------------------------------------------
--  create_order — the only way an order is written.
--  Prices, stock and discount are ALL recomputed from the database, so a
--  tampered cart in the browser cannot change what a customer is charged.
-- ---------------------------------------------------------------------
create or replace function public.create_order(
  p_customer_name text,
  p_phone         text,
  p_address       text,
  p_city          text,
  p_items         jsonb,                 -- [{"product_id":"...","quantity":2}, ...]
  p_coupon_code   text default null,
  p_notes         text default null
) returns public.orders
language plpgsql security definer set search_path = public as $$
declare
  v_order     public.orders%rowtype;
  v_item      jsonb;
  v_product   public.products%rowtype;
  v_qty       int;
  v_subtotal  numeric(10,2) := 0;
  v_discount  numeric(10,2) := 0;
  v_delivery  numeric(10,2) := 0;
  v_settings  public.store_settings%rowtype;
  v_img       text;
  v_valid     boolean;
begin
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then
    raise exception 'Your bag is empty.';
  end if;
  if coalesce(trim(p_customer_name),'') = '' or coalesce(trim(p_phone),'') = ''
     or coalesce(trim(p_address),'') = '' or coalesce(trim(p_city),'') = '' then
    raise exception 'Name, phone, address and city are all required.';
  end if;

  select * into v_settings from public.store_settings where id = 1;

  -- Pass 1: price the bag from the products table and check stock.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, coalesce((v_item->>'quantity')::int, 1));
    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and is_active for update;
    if not found then raise exception 'One of the items is no longer available.'; end if;
    if v_product.stock < v_qty then
      raise exception 'Only % left of "%".', v_product.stock, v_product.title;
    end if;
    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  if p_coupon_code is not null and trim(p_coupon_code) <> '' then
    select valid, discount into v_valid, v_discount
      from public.validate_coupon(p_coupon_code, v_subtotal);
    if not coalesce(v_valid, false) then v_discount := 0; end if;
  end if;

  v_delivery := case when (v_subtotal - v_discount) >= v_settings.free_delivery_over
                     then 0 else v_settings.delivery_charge end;

  insert into public.orders (user_id, customer_name, phone, address, city, notes,
                             subtotal, delivery_charge, discount, total, coupon_code)
  values (auth.uid(), trim(p_customer_name), trim(p_phone), trim(p_address), trim(p_city),
          nullif(trim(coalesce(p_notes,'')),''),
          v_subtotal, v_delivery, v_discount, v_subtotal - v_discount + v_delivery,
          case when v_discount > 0 then upper(trim(p_coupon_code)) else null end)
  returning * into v_order;

  -- Pass 2: snapshot each line and take the stock down.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, coalesce((v_item->>'quantity')::int, 1));
    select * into v_product from public.products where id = (v_item->>'product_id')::uuid;
    select url into v_img from public.product_images
      where product_id = v_product.id order by sort_order limit 1;

    insert into public.order_items (order_id, product_id, title, sku, image_url, unit_price, quantity, line_total)
    values (v_order.id, v_product.id, v_product.title, v_product.sku, v_img,
            v_product.price, v_qty, v_product.price * v_qty);

    update public.products set stock = stock - v_qty where id = v_product.id;
  end loop;

  if v_discount > 0 then
    update public.coupons set used_count = used_count + 1
      where upper(code) = upper(trim(p_coupon_code));
  end if;

  return v_order;
end $$;

grant execute on function public.create_order(text,text,text,text,jsonb,text,text) to anon, authenticated;
grant execute on function public.validate_coupon(text,numeric) to anon, authenticated;

-- Look an order up by number + phone, so a guest can track without an account.
create or replace function public.track_order(p_order_number text, p_phone text)
returns setof public.orders
language sql stable security definer set search_path = public as $$
  select * from public.orders
   where upper(order_number) = upper(trim(p_order_number))
     and regexp_replace(phone, '\D', '', 'g') = regexp_replace(trim(p_phone), '\D', '', 'g')
   limit 1;
$$;
grant execute on function public.track_order(text,text) to anon, authenticated;

-- ---------------------------------------------------------------------
--  Reviews — anyone reads APPROVED ones. A signed-in customer may write
--  one; it lands as 'pending' until an admin approves it.
-- ---------------------------------------------------------------------
drop policy if exists reviews_read on public.reviews;
create policy reviews_read on public.reviews for select
  using (status = 'approved' or user_id = auth.uid() or public.is_admin());

drop policy if exists reviews_insert on public.reviews;
create policy reviews_insert on public.reviews for insert
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists reviews_update_own on public.reviews;
create policy reviews_update_own on public.reviews for update
  using (user_id = auth.uid() and status = 'pending')
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists reviews_admin on public.reviews;
create policy reviews_admin on public.reviews for all
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
--  Wishlists — strictly your own.
-- ---------------------------------------------------------------------
drop policy if exists wishlists_own on public.wishlists;
create policy wishlists_own on public.wishlists for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
--  Storage buckets
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
  values ('product-images','product-images', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public)
  values ('review-images','review-images', true) on conflict (id) do nothing;

drop policy if exists "product images are public" on storage.objects;
create policy "product images are public" on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "admins manage product images" on storage.objects;
create policy "admins manage product images" on storage.objects for all
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "review images are public" on storage.objects;
create policy "review images are public" on storage.objects for select
  using (bucket_id = 'review-images');

drop policy if exists "customers upload review images" on storage.objects;
create policy "customers upload review images" on storage.objects for insert
  with check (bucket_id = 'review-images' and auth.uid() is not null);
