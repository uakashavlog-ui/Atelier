create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

do $$ begin create type public.order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled'); exception when duplicate_object then null; end $$;
do $$ begin create type public.coupon_type as enum ('percentage','fixed'); exception when duplicate_object then null; end $$;
do $$ begin create type public.app_role as enum ('customer','admin'); exception when duplicate_object then null; end $$;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text, email text, phone text, avatar_url text,
 role public.app_role not null default 'customer', created_at timestamptz not null default now()
);
create table public.categories (
 id uuid primary key default gen_random_uuid(), name text not null unique, slug text not null unique,
 image_url text, sort_order int not null default 0, is_active boolean not null default true, created_at timestamptz not null default now()
);
create table public.products (
 id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
 description text, details text, category_id uuid references public.categories(id) on delete set null,
 gender text not null default 'unisex' check (gender in ('men','women','unisex')),
 price numeric(10,2) not null check (price >= 0), sale_price numeric(10,2) check (sale_price is null or sale_price >= 0),
 is_on_sale boolean not null default false, sizes text[] not null default '{}', colors jsonb not null default '[]'::jsonb,
 stock_quantity int not null default 0 check (stock_quantity >= 0), sku text,
 is_published boolean not null default true, is_new boolean not null default false, is_best_seller boolean not null default false,
 rating_avg numeric(2,1) not null default 0, rating_count int not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index products_category_id_idx on public.products(category_id);
create index products_published_created_idx on public.products(is_published, created_at desc);
create index products_name_trgm_idx on public.products using gin (name gin_trgm_ops);

create table public.product_images (
 id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
 url text not null, sort_order int not null default 0
);
create index product_images_product_sort_idx on public.product_images(product_id, sort_order);
create table public.reviews (
 id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade, author_name text,
 rating int not null check (rating between 1 and 5), comment text, is_approved boolean not null default true,
 created_at timestamptz not null default now()
);
create index reviews_product_approved_idx on public.reviews(product_id, is_approved);
create table public.wishlist_items (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
 product_id uuid not null references public.products(id) on delete cascade, created_at timestamptz not null default now(),
 unique(user_id, product_id)
);
create table public.addresses (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
 full_name text not null, phone text not null, address_line text not null, city text not null, postal_code text,
 is_default boolean not null default false, created_at timestamptz not null default now()
);
create unique index addresses_one_default_per_user_idx on public.addresses(user_id) where is_default;

create sequence public.order_number_seq;
create table public.orders (
 id uuid primary key default gen_random_uuid(), order_number text not null unique,
 user_id uuid references public.profiles(id) on delete set null, customer_name text not null, customer_phone text not null,
 customer_email text, address_line text not null, city text not null, postal_code text,
 subtotal numeric(10,2) not null check (subtotal >= 0), shipping_fee numeric(10,2) not null check (shipping_fee >= 0),
 discount_amount numeric(10,2) not null default 0 check (discount_amount >= 0),
 total numeric(10,2) not null check (total >= 0), coupon_code text,
 payment_method text not null default 'cod' check (payment_method = 'cod'),
 status public.order_status not null default 'pending', notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index orders_user_created_idx on public.orders(user_id, created_at desc);
create index orders_status_created_idx on public.orders(status, created_at desc);
create index orders_order_number_idx on public.orders(order_number);
create table public.order_items (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id) on delete set null, product_name text not null, image_url text,
 size text, color text, quantity int not null check (quantity > 0),
 unit_price numeric(10,2) not null check (unit_price >= 0), line_total numeric(10,2) not null check (line_total >= 0)
);
create index order_items_order_id_idx on public.order_items(order_id);
create table public.order_status_history (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
 status public.order_status not null, note text, changed_by uuid, created_at timestamptz not null default now()
);
create index order_status_history_order_created_idx on public.order_status_history(order_id, created_at);
create table public.coupons (
 id uuid primary key default gen_random_uuid(), code text not null unique, type public.coupon_type not null,
 value numeric(10,2) not null check (value > 0), min_order_amount numeric(10,2) not null default 0 check (min_order_amount >= 0),
 expires_at timestamptz, usage_limit int check (usage_limit is null or usage_limit > 0),
 used_count int not null default 0 check (used_count >= 0), is_active boolean not null default true,
 created_at timestamptz not null default now(), check (code = upper(code)), check (type <> 'percentage' or value <= 100)
);
create table public.banners (
 id uuid primary key default gen_random_uuid(), image_url text, title text, subtitle text, button_text text, button_link text,
 sort_order int not null default 0, is_active boolean not null default true, created_at timestamptz not null default now()
);
create table public.site_settings (
 id int primary key default 1 check (id = 1), brand_name text not null default '[BRAND_NAME]',
 logo_url text, favicon_url text, whatsapp_number text, phone text, email text, address text, city text,
 google_maps_link text, instagram_url text, facebook_url text, tiktok_url text,
 announcement_text text not null default 'Free Delivery on Orders Above Rs. 2000 | Cash on Delivery Available | Nationwide Delivery Across Pakistan',
 announcement_enabled boolean not null default true, free_shipping_min numeric(10,2) not null default 2000 check (free_shipping_min >= 0),
 shipping_fee numeric(10,2) not null default 200 check (shipping_fee >= 0),
 whatsapp_order_template text not null default E'Hello {brand_name}, I want to order:\n{items}\nTotal: {total}\nName: {name}\nPhone: {phone}\nAddress: {address}, {city}',
 admin_whatsapp_number text, updated_at timestamptz not null default now()
);
create table public.newsletter_subscribers (
 id uuid primary key default gen_random_uuid(), email text not null unique, created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin') $$;
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$ begin
 insert into public.profiles(id,full_name,email,role)
 values(new.id,coalesce(new.raw_user_meta_data->>'full_name',split_part(new.email,'@',1)),new.email,'customer')
 on conflict(id) do update set email=excluded.email;
 return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public, pg_temp
as $$ begin new.updated_at=now(); return new; end $$;
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger orders_set_updated_at before update on public.orders for each row execute function public.set_updated_at();
create trigger settings_set_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
create or replace function public.generate_order_number()
returns text language sql volatile set search_path = public, pg_temp
as $$ select 'PK-'||to_char(now(),'YYYY')||'-'||lpad(nextval('public.order_number_seq')::text,5,'0') $$;

create or replace function public.record_order_status_history()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
 if tg_op='INSERT' then
  insert into public.order_status_history(order_id,status,note,changed_by) values(new.id,new.status,'Order placed',new.user_id);
 elsif new.status is distinct from old.status then
  insert into public.order_status_history(order_id,status,note,changed_by) values(new.id,new.status,null,(select auth.uid()));
  if new.status='cancelled' and old.status<>'cancelled' then
   update public.products p set stock_quantity=p.stock_quantity+x.quantity
   from (select product_id,sum(quantity)::int quantity from public.order_items where order_id=new.id and product_id is not null group by product_id) x
   where p.id=x.product_id;
  end if;
 end if;
 return new;
end $$;
create trigger orders_status_history after insert or update of status on public.orders for each row execute function public.record_order_status_history();

create or replace function public.refresh_product_rating()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_product uuid;
begin
 v_product:=case when tg_op='DELETE' then old.product_id else new.product_id end;
 update public.products p set
  rating_avg=coalesce((select round(avg(r.rating)::numeric,1) from public.reviews r where r.product_id=v_product and r.is_approved),0),
  rating_count=(select count(*) from public.reviews r where r.product_id=v_product and r.is_approved)
 where p.id=v_product;
 if tg_op='UPDATE' and old.product_id is distinct from new.product_id then
  update public.products p set rating_avg=coalesce((select round(avg(r.rating)::numeric,1) from public.reviews r where r.product_id=old.product_id and r.is_approved),0),
  rating_count=(select count(*) from public.reviews r where r.product_id=old.product_id and r.is_approved) where p.id=old.product_id;
 end if;
 return coalesce(new,old);
end $$;
create trigger reviews_refresh_rating after insert or update or delete on public.reviews for each row execute function public.refresh_product_rating();

create or replace function public.validate_coupon(p_code text,p_subtotal numeric)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare c public.coupons%rowtype; d numeric(10,2);
begin
 select * into c from public.coupons where code=upper(trim(coalesce(p_code,''))) and is_active;
 if not found then return jsonb_build_object('valid',false,'discount',0,'message','Coupon not found or inactive'); end if;
 if c.expires_at is not null and c.expires_at<=now() then return jsonb_build_object('valid',false,'discount',0,'message','Coupon has expired'); end if;
 if c.usage_limit is not null and c.used_count>=c.usage_limit then return jsonb_build_object('valid',false,'discount',0,'message','Coupon usage limit reached'); end if;
 if coalesce(p_subtotal,0)<c.min_order_amount then return jsonb_build_object('valid',false,'discount',0,'message','Minimum order amount not reached'); end if;
 d:=case when c.type='percentage' then round(least(p_subtotal,p_subtotal*c.value/100),2) else least(p_subtotal,c.value) end;
 return jsonb_build_object('valid',true,'discount',d,'message','Coupon applied');
end $$;

create or replace function public.place_order(payload jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp
as $$
declare
 v_user uuid:=(select auth.uid()); v_name text:=nullif(trim(payload->>'customer_name'),'');
 v_phone text:=nullif(trim(payload->>'customer_phone'),''); v_email text:=nullif(trim(payload->>'customer_email'),'');
 v_address text:=nullif(trim(payload->>'address_line'),''); v_city text:=nullif(trim(payload->>'city'),'');
 v_postal text:=nullif(trim(payload->>'postal_code'),''); v_coupon text:=upper(trim(coalesce(payload->>'coupon_code','')));
 v_item jsonb; v_product public.products%rowtype; v_coupon_row public.coupons%rowtype;
 v_qty int; v_subtotal numeric(10,2):=0; v_discount numeric(10,2):=0; v_shipping numeric(10,2):=0;
 v_total numeric(10,2); v_free_min numeric(10,2); v_default_shipping numeric(10,2);
 v_order_id uuid; v_order_no text; v_unit numeric(10,2); v_line numeric(10,2); v_image text;
begin
 if v_name is null or v_phone is null or v_address is null or v_city is null then raise exception 'Name, phone, address and city are required'; end if;
 if jsonb_typeof(payload->'items')<>'array' or jsonb_array_length(payload->'items')=0 then raise exception 'At least one item is required'; end if;
 if length(v_phone)<10 or length(v_phone)>16 then raise exception 'Invalid phone number'; end if;
 select free_shipping_min,shipping_fee into v_free_min,v_default_shipping from public.site_settings where id=1;
 v_free_min:=coalesce(v_free_min,2000); v_default_shipping:=coalesce(v_default_shipping,200);
 for v_item in select value from jsonb_array_elements(payload->'items') loop
  if coalesce((v_item->>'quantity')::int,0)<=0 then raise exception 'Invalid item quantity'; end if;
  v_qty:=(v_item->>'quantity')::int;
  select * into v_product from public.products where id=(v_item->>'product_id')::uuid and is_published for update;
  if not found then raise exception 'A product is unavailable'; end if;
  if v_product.stock_quantity<v_qty then raise exception 'Insufficient stock for %',v_product.name; end if;
  v_unit:=case when v_product.is_on_sale and v_product.sale_price is not null then v_product.sale_price else v_product.price end;
  v_subtotal:=v_subtotal+v_unit*v_qty;
 end loop;
 if v_coupon<>'' then
  select * into v_coupon_row from public.coupons where code=v_coupon and is_active for update;
  if not found then raise exception 'Coupon not found or inactive'; end if;
  if v_coupon_row.expires_at is not null and v_coupon_row.expires_at<=now() then raise exception 'Coupon has expired'; end if;
  if v_coupon_row.usage_limit is not null and v_coupon_row.used_count>=v_coupon_row.usage_limit then raise exception 'Coupon usage limit reached'; end if;
  if v_subtotal<v_coupon_row.min_order_amount then raise exception 'Minimum order amount for coupon not reached'; end if;
  v_discount:=case when v_coupon_row.type='percentage' then round(least(v_subtotal,v_subtotal*v_coupon_row.value/100),2) else least(v_subtotal,v_coupon_row.value) end;
 end if;
 v_shipping:=case when (v_subtotal-v_discount)>=v_free_min then 0 else v_default_shipping end;
 v_total:=greatest(0,v_subtotal-v_discount)+v_shipping;
 v_order_no:=public.generate_order_number();
 insert into public.orders(order_number,user_id,customer_name,customer_phone,customer_email,address_line,city,postal_code,subtotal,shipping_fee,discount_amount,total,coupon_code,payment_method,status)
 values(v_order_no,v_user,v_name,v_phone,v_email,v_address,v_city,v_postal,v_subtotal,v_shipping,v_discount,v_total,nullif(v_coupon,''),'cod','pending') returning id into v_order_id;
 for v_item in select value from jsonb_array_elements(payload->'items') loop
  v_qty:=(v_item->>'quantity')::int;
  select * into v_product from public.products where id=(v_item->>'product_id')::uuid for update;
  v_unit:=case when v_product.is_on_sale and v_product.sale_price is not null then v_product.sale_price else v_product.price end;
  v_line:=v_unit*v_qty;
  select pi.url into v_image from public.product_images pi where pi.product_id=v_product.id order by pi.sort_order limit 1;
  insert into public.order_items(order_id,product_id,product_name,image_url,size,color,quantity,unit_price,line_total)
  values(v_order_id,v_product.id,v_product.name,v_image,nullif(v_item->>'size',''),nullif(v_item->>'color',''),v_qty,v_unit,v_line);
  update public.products set stock_quantity=stock_quantity-v_qty where id=v_product.id;
 end loop;
 if v_coupon<>'' then update public.coupons set used_count=used_count+1 where id=v_coupon_row.id; end if;
 return jsonb_build_object('order_id',v_order_id,'order_number',v_order_no,'total',v_total,'subtotal',v_subtotal,'shipping_fee',v_shipping,'discount_amount',v_discount);
end $$;

create or replace function public.get_order_public(p_order_number text,p_phone text)
returns jsonb language sql stable security definer set search_path = public, pg_temp
as $$
 select jsonb_build_object('order',to_jsonb(o),
 'items',coalesce((select jsonb_agg(to_jsonb(i)) from public.order_items i where i.order_id=o.id),'[]'::jsonb),
 'history',coalesce((select jsonb_agg(to_jsonb(h) order by h.created_at) from public.order_status_history h where h.order_id=o.id),'[]'::jsonb))
 from public.orders o where o.order_number=upper(trim(p_order_number))
 and regexp_replace(o.customer_phone,'[^0-9]','','g')=regexp_replace(coalesce(p_phone,''),'[^0-9]','','g')
 and length(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'))>=10
$$;
create or replace function public.cancel_order_restore_stock(p_order_id uuid)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$ begin
 if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 update public.orders set status='cancelled' where id=p_order_id and status<>'cancelled' and status<>'delivered';
 return found;
end $$;
create or replace function public.admin_dashboard_stats()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp
as $$ begin
 if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 return jsonb_build_object('orders',(select count(*) from public.orders),
 'revenue',(select coalesce(sum(total),0) from public.orders where status<>'cancelled'),
 'products',(select count(*) from public.products),'customers',(select count(*) from public.profiles where role='customer'),
 'low_stock',(select count(*) from public.products where stock_quantity<=5));
end $$;
create or replace function public.admin_revenue_last_30_days()
returns table(day date,revenue numeric) language plpgsql stable security definer set search_path = public, pg_temp
as $$ begin
 if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 return query select d::date,coalesce(sum(o.total),0)::numeric from generate_series(current_date-29,current_date,interval '1 day') d
 left join public.orders o on o.created_at::date=d::date and o.status<>'cancelled' group by d order by d;
end $$;
create or replace function public.admin_order_status_counts()
returns table(status public.order_status,count bigint) language plpgsql stable security definer set search_path = public, pg_temp
as $$ begin
 if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 return query select s.status,coalesce(c.n,0)::bigint from unnest(enum_range(null::public.order_status)) s(status)
 left join (select o.status,count(*) n from public.orders o group by o.status) c on c.status=s.status
 order by array_position(enum_range(null::public.order_status),s.status);
end $$;

create or replace view public.admin_customers_view with (security_invoker=true) as
select p.id,p.full_name,p.email,p.phone,p.avatar_url,p.created_at as joined_at,
 count(o.id)::bigint as orders_count,coalesce(sum(o.total) filter(where o.status<>'cancelled'),0)::numeric(10,2) as total_spent
from public.profiles p left join public.orders o on o.user_id=p.id
where p.role='customer' group by p.id;

do $$ declare t text; begin
 foreach t in array array['profiles','categories','products','product_images','reviews','wishlist_items','addresses','orders','order_items','order_status_history','coupons','banners','site_settings','newsletter_subscribers'] loop
  execute format('alter table public.%I enable row level security',t);
 end loop;
end $$;

create policy profiles_select_self_or_admin on public.profiles for select to authenticated using (id=(select auth.uid()) or public.is_admin());
create policy profiles_admin_all on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy profiles_update_self on public.profiles for update to authenticated using (id=(select auth.uid()))
with check (id=(select auth.uid()) and role=(select p.role from public.profiles p where p.id=(select auth.uid())));
revoke insert,update on public.profiles from anon,authenticated;
grant select on public.profiles to authenticated;
grant update(full_name,phone,avatar_url) on public.profiles to authenticated;
grant all on public.profiles to service_role;

create policy categories_public_active on public.categories for select to anon,authenticated using (is_active or public.is_admin());
create policy categories_admin_all on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy products_public_published on public.products for select to anon,authenticated using (is_published or public.is_admin());
create policy products_admin_all on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy product_images_public_published on public.product_images for select to anon,authenticated using (exists(select 1 from public.products p where p.id=product_id and (p.is_published or public.is_admin())));
create policy product_images_admin_all on public.product_images for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy reviews_public_approved on public.reviews for select to anon,authenticated using (is_approved or public.is_admin());
create policy reviews_customer_insert on public.reviews for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='customer'));
create policy reviews_admin_all on public.reviews for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy wishlist_own_all on public.wishlist_items for all to authenticated using (user_id=(select auth.uid()) or public.is_admin()) with check (user_id=(select auth.uid()) or public.is_admin());
create policy addresses_own_all on public.addresses for all to authenticated using (user_id=(select auth.uid()) or public.is_admin()) with check (user_id=(select auth.uid()) or public.is_admin());
create policy orders_owner_or_admin_select on public.orders for select to authenticated using (user_id=(select auth.uid()) or public.is_admin());
create policy orders_admin_all on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy order_items_owner_or_admin_select on public.order_items for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=(select auth.uid()) or public.is_admin())));
create policy order_items_admin_all on public.order_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy order_history_owner_or_admin_select on public.order_status_history for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=(select auth.uid()) or public.is_admin())));
create policy order_history_admin_all on public.order_status_history for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy coupons_admin_all on public.coupons for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy banners_public_active on public.banners for select to anon,authenticated using (is_active or public.is_admin());
create policy banners_admin_all on public.banners for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy settings_public_read on public.site_settings for select to anon,authenticated using (true);
create policy settings_admin_update on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy settings_admin_insert on public.site_settings for insert to authenticated with check (public.is_admin());
create policy newsletter_public_insert on public.newsletter_subscribers for insert to anon,authenticated with check (length(trim(email))>3);
create policy newsletter_admin_select on public.newsletter_subscribers for select to authenticated using (public.is_admin());

grant usage on schema public to anon,authenticated;
grant select on public.categories,public.products,public.product_images,public.reviews,public.banners,public.site_settings to anon,authenticated;
grant select,insert,update,delete on public.wishlist_items,public.addresses to authenticated;
grant select on public.orders,public.order_items,public.order_status_history,public.profiles to authenticated;
grant insert on public.reviews to authenticated;
grant insert on public.newsletter_subscribers to anon,authenticated;
grant select on public.admin_customers_view to authenticated;
grant usage,select on sequence public.order_number_seq to authenticated;
grant execute on function public.is_admin() to anon,authenticated;
grant execute on function public.validate_coupon(text,numeric) to anon,authenticated;
grant execute on function public.place_order(jsonb) to anon,authenticated;
grant execute on function public.get_order_public(text,text) to anon,authenticated;
grant execute on function public.cancel_order_restore_stock(uuid) to authenticated;
grant execute on function public.admin_dashboard_stats() to authenticated;
grant execute on function public.admin_revenue_last_30_days() to authenticated;
grant execute on function public.admin_order_status_counts() to authenticated;
