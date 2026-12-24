-- VELUSH store foundation: categories, products, stock variants, guest COD orders.
-- Run this migration in the VELUSH Supabase project SQL editor or with Supabase CLI.

create extension if not exists pgcrypto;

create or replace function public.is_velush_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique,
  description text not null default '',
  price numeric(10,2) not null check (price > 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price >= price),
  image_url text,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  featured boolean not null default false,
  stock_total integer not null default 0 check (stock_total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  size text not null,
  color text,
  price_override numeric(10,2) check (price_override is null or price_override > 0),
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('VLS-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
  idempotency_key uuid not null unique,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  delivery_zone text not null check (delivery_zone in ('dhaka','outside_dhaka')),
  notes text,
  subtotal numeric(10,2) not null default 0 check (subtotal >= 0),
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  total numeric(10,2) not null default 0 check (total >= 0),
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  status text not null default 'new' check (status in ('new','confirmed','processing','shipped','delivered','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete restrict,
  product_name text not null,
  variant_label text not null default '',
  sku text not null,
  unit_price numeric(10,2) not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 10),
  line_total numeric(10,2) not null check (line_total > 0),
  created_at timestamptz not null default now()
);

create index if not exists products_status_idx on public.products(status);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists product_variants_product_idx on public.product_variants(product_id);
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_phone_idx on public.orders(phone);
create index if not exists order_items_order_idx on public.order_items(order_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
drop trigger if exists variants_set_updated_at on public.product_variants;
create trigger variants_set_updated_at before update on public.product_variants
for each row execute function public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.refresh_product_stock_total()
returns trigger language plpgsql as $$
declare
  target_product_id uuid;
begin
  if tg_op = 'DELETE' then
    target_product_id := old.product_id;
  else
    target_product_id := new.product_id;
  end if;
  update public.products p
  set stock_total = coalesce((select sum(v.stock) from public.product_variants v where v.product_id = target_product_id and v.active),0)
  where p.id = target_product_id;
  if tg_op = 'UPDATE' and old.product_id is distinct from new.product_id then
    update public.products p
    set stock_total = coalesce((select sum(v.stock) from public.product_variants v where v.product_id = old.product_id and v.active),0)
    where p.id = old.product_id;
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
drop trigger if exists variants_refresh_stock_total on public.product_variants;
create trigger variants_refresh_stock_total after insert or update or delete on public.product_variants
for each row execute function public.refresh_product_stock_total();

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Categories are visible to everyone" on public.categories;
create policy "Categories are visible to everyone" on public.categories for select to anon, authenticated using (true);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated using (public.is_velush_admin()) with check (public.is_velush_admin());

drop policy if exists "Published products are public" on public.products;
create policy "Published products are public" on public.products for select to anon, authenticated using (status = 'active');
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_velush_admin()) with check (public.is_velush_admin());

drop policy if exists "Available variants are public" on public.product_variants;
create policy "Available variants are public" on public.product_variants for select to anon, authenticated using (
  active = true and stock > 0 and exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
);
drop policy if exists "Admins manage variants" on public.product_variants;
create policy "Admins manage variants" on public.product_variants for all to authenticated using (public.is_velush_admin()) with check (public.is_velush_admin());

drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders" on public.orders for select to authenticated using (public.is_velush_admin());
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_velush_admin()) with check (public.is_velush_admin());
drop policy if exists "Admins read order items" on public.order_items;
create policy "Admins read order items" on public.order_items for select to authenticated using (public.is_velush_admin());

-- Explicit table grants; RLS remains the row-level authorization boundary.
grant select on public.categories, public.products, public.product_variants to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_variants to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;
-- No anon/authenticated insert path for orders: checkout goes through the protected Edge Function.

insert into public.categories (name,slug,position) values
  ('T-shirts','t-shirts',1),
  ('Polo T-shirts','polo-t-shirts',2),
  ('Cubon Shirts','cubon-shirts',3),
  ('Punjabi','punjabi',4),
  ('Shirts','shirts',5)
on conflict (slug) do update set name = excluded.name, position = excluded.position;

-- Atomically validate the cart, lock stock rows, reserve stock and create a COD order.
create or replace function public.place_guest_order(
  p_customer_name text,
  p_phone text,
  p_email text,
  p_address text,
  p_delivery_zone text,
  p_notes text,
  p_items jsonb,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_item record;
  v_variant record;
  v_existing record;
  v_subtotal numeric(10,2) := 0;
  v_delivery numeric(10,2) := 0;
  v_total numeric(10,2) := 0;
  v_line numeric(10,2);
begin
  if p_idempotency_key is null then
    raise exception 'A valid checkout request ID is required.' using errcode = '22023';
  end if;

  -- Return an existing completed order for a retried request. The unique
  -- constraint below also handles two copies of the same request racing.
  select id, order_number, subtotal, delivery_fee, total
    into v_existing
    from public.orders
   where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object(
      'order_id',v_existing.id,
      'order_number',v_existing.order_number,
      'subtotal',v_existing.subtotal,
      'delivery_fee',v_existing.delivery_fee,
      'total',v_existing.total,
      'payment_method','cod',
      'replayed',true
    );
  end if;

  if p_customer_name is null or char_length(trim(p_customer_name)) not between 2 and 100 then
    raise exception 'Enter a valid customer name.' using errcode = '22023';
  end if;
  if p_phone is null or trim(p_phone) !~ '^01[3-9][0-9]{8}$' then
    raise exception 'Enter a valid Bangladesh mobile number.' using errcode = '22023';
  end if;
  if p_address is null or char_length(trim(p_address)) not between 8 and 500 then
    raise exception 'Enter a complete delivery address.' using errcode = '22023';
  end if;
  if p_delivery_zone is null or p_delivery_zone not in ('dhaka','outside_dhaka') then
    raise exception 'Choose a valid delivery area.' using errcode = '22023';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'Your cart is empty or contains too many line items.' using errcode = '22023';
  end if;
  if p_email is not null and char_length(trim(p_email)) > 254 then
    raise exception 'Email address is too long.' using errcode = '22023';
  end if;
  if p_email is not null and trim(p_email) <> '' and trim(p_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then
    raise exception 'Enter a valid email address.' using errcode = '22023';
  end if;
  if p_notes is not null and char_length(p_notes) > 500 then
    raise exception 'Order note is too long.' using errcode = '22023';
  end if;

  insert into public.orders(customer_name,phone,email,address,delivery_zone,notes,idempotency_key)
  values (trim(p_customer_name),trim(p_phone),nullif(trim(p_email),''),trim(p_address),p_delivery_zone,nullif(trim(p_notes),''),p_idempotency_key)
  on conflict (idempotency_key) do nothing
  returning id, order_number into v_order_id, v_order_number;

  if v_order_id is null then
    -- Another transaction completed the same request after our first lookup.
    select id, order_number, subtotal, delivery_fee, total
      into v_existing
      from public.orders
     where idempotency_key = p_idempotency_key;
    if not found then
      raise exception 'The checkout request could not be confirmed. Please try again.';
    end if;
    return jsonb_build_object(
      'order_id',v_existing.id,
      'order_number',v_existing.order_number,
      'subtotal',v_existing.subtotal,
      'delivery_fee',v_existing.delivery_fee,
      'total',v_existing.total,
      'payment_method','cod',
      'replayed',true
    );
  end if;

  for v_item in
    select (item ->> 'variant_id')::uuid as variant_id,
           sum((item ->> 'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) as t(item)
    group by (item ->> 'variant_id')::uuid
    order by (item ->> 'variant_id')::uuid
  loop
    if v_item.quantity < 1 or v_item.quantity > 10 then
      raise exception 'Each item quantity must be between 1 and 10.' using errcode = '22023';
    end if;

    select pv.id, pv.product_id, pv.sku, pv.size, pv.color, pv.stock,
           coalesce(pv.price_override,p.price) as unit_price,
           p.name as product_name, p.status as product_status
      into v_variant
      from public.product_variants pv
      join public.products p on p.id = pv.product_id
     where pv.id = v_item.variant_id and pv.active = true and p.status = 'active'
     for update of pv;

    if not found then
      raise exception 'One of the selected items is no longer available.' using errcode = '22023';
    end if;
    if v_variant.stock < v_item.quantity then
      raise exception 'Not enough stock remains for % (%).', v_variant.product_name, v_variant.size using errcode = '22023';
    end if;

    v_line := v_variant.unit_price * v_item.quantity;
    v_subtotal := v_subtotal + v_line;
    insert into public.order_items(order_id,product_id,variant_id,product_name,variant_label,sku,unit_price,quantity,line_total)
    values (v_order_id,v_variant.product_id,v_variant.id,v_variant.product_name,
      concat_ws(' / ',nullif(v_variant.size,''),nullif(v_variant.color,'')),v_variant.sku,v_variant.unit_price,v_item.quantity,v_line);
    update public.product_variants set stock = stock - v_item.quantity where id = v_variant.id;
  end loop;

  if v_subtotal > 3500 then
    v_delivery := 0;
  elsif p_delivery_zone = 'dhaka' then
    v_delivery := 80;
  else
    v_delivery := 130;
  end if;
  v_total := v_subtotal + v_delivery;
  update public.orders set subtotal = v_subtotal, delivery_fee = v_delivery, total = v_total where id = v_order_id;

  return jsonb_build_object('order_id',v_order_id,'order_number',v_order_number,'subtotal',v_subtotal,'delivery_fee',v_delivery,'total',v_total,'payment_method','cod','replayed',false);
end;
$$;

revoke all on function public.place_guest_order(text,text,text,text,text,text,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.place_guest_order(text,text,text,text,text,text,jsonb,uuid) to service_role;

-- A cancelled order is terminal. Only orders not yet shipped may be cancelled.
create or replace function public.guard_order_status_transition()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'A cancelled order cannot be reopened.' using errcode = '22023';
  end if;
  if new.status = 'cancelled' and old.status in ('shipped','delivered') then
    raise exception 'An order cannot be cancelled after shipment. Handle this as a return instead.' using errcode = '22023';
  end if;
  return new;
end;
$$;

drop trigger if exists orders_guard_status_transition on public.orders;
create trigger orders_guard_status_transition before update of status on public.orders
for each row execute function public.guard_order_status_transition();

-- Return reserved stock exactly once when an eligible order is cancelled.
create or replace function public.restore_stock_for_cancelled_order()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.status is distinct from new.status and new.status = 'cancelled' then
    update public.product_variants pv
       set stock = pv.stock + oi.quantity
      from public.order_items oi
     where oi.order_id = new.id
       and oi.variant_id = pv.id;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_restore_stock_on_cancel on public.orders;
create trigger orders_restore_stock_on_cancel after update of status on public.orders
for each row execute function public.restore_stock_for_cancelled_order();

-- Public product photos; only admins may upload, update or remove files.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view VELUSH product images" on storage.objects;
create policy "Public can view VELUSH product images" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "VELUSH admins upload product images" on storage.objects;
create policy "VELUSH admins upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_velush_admin());
drop policy if exists "VELUSH admins update product images" on storage.objects;
create policy "VELUSH admins update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_velush_admin()) with check (bucket_id = 'product-images' and public.is_velush_admin());
drop policy if exists "VELUSH admins delete product images" on storage.objects;
create policy "VELUSH admins delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_velush_admin());
