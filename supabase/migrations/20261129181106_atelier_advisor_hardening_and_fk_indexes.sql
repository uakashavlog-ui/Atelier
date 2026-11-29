-- Performance: cover every FK reported by Supabase advisors.
create index if not exists order_items_product_id_idx on public.order_items(product_id);
create index if not exists reviews_user_id_idx on public.reviews(user_id);
create index if not exists wishlist_items_product_id_idx on public.wishlist_items(product_id);

-- Remove the automatically installed event-trigger helper from public RPC execution.
revoke all on function public.rls_auto_enable() from public, anon, authenticated;

-- Profiles: one SELECT and one UPDATE policy for owner/admin; admins retain write access.
drop policy if exists profiles_admin_all on public.profiles;
drop policy if exists profiles_select_self_or_admin on public.profiles;
create policy profiles_select_self_or_admin on public.profiles for select to authenticated
using (id=(select auth.uid()) or public.is_admin());
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self_or_admin on public.profiles for update to authenticated
using (id=(select auth.uid()) or public.is_admin())
with check (id=(select auth.uid()) or public.is_admin());

-- Categories: public active rows, admins can see inactive rows and manage records.
drop policy if exists categories_admin_all on public.categories;
drop policy if exists categories_public_active on public.categories;
create policy categories_public_active on public.categories for select to anon,authenticated
using (is_active or public.is_admin());
create policy categories_admin_insert on public.categories for insert to authenticated with check (public.is_admin());
create policy categories_admin_update on public.categories for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy categories_admin_delete on public.categories for delete to authenticated using (public.is_admin());

-- Products and images follow the same one-read-policy pattern.
drop policy if exists products_admin_all on public.products;
drop policy if exists products_public_published on public.products;
create policy products_public_published on public.products for select to anon,authenticated
using (is_published or public.is_admin());
create policy products_admin_insert on public.products for insert to authenticated with check (public.is_admin());
create policy products_admin_update on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy products_admin_delete on public.products for delete to authenticated using (public.is_admin());

drop policy if exists product_images_admin_all on public.product_images;
drop policy if exists product_images_public_published on public.product_images;
create policy product_images_public_published on public.product_images for select to anon,authenticated
using (exists(select 1 from public.products p where p.id=product_id and (p.is_published or public.is_admin())));
create policy product_images_admin_insert on public.product_images for insert to authenticated with check (public.is_admin());
create policy product_images_admin_update on public.product_images for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy product_images_admin_delete on public.product_images for delete to authenticated using (public.is_admin());

-- Reviews: combine approved/admin SELECT and customer/admin INSERT into single policies.
drop policy if exists reviews_admin_all on public.reviews;
drop policy if exists reviews_public_approved on public.reviews;
drop policy if exists reviews_customer_insert on public.reviews;
create policy reviews_public_approved on public.reviews for select to anon,authenticated
using (is_approved or public.is_admin());
create policy reviews_customer_or_admin_insert on public.reviews for insert to authenticated
with check (
 public.is_admin() or
 (user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='customer'))
);
create policy reviews_admin_update on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy reviews_admin_delete on public.reviews for delete to authenticated using (public.is_admin());

-- Orders and child rows: a single owner/admin SELECT policy plus admin writes.
drop policy if exists orders_admin_all on public.orders;
drop policy if exists orders_owner_or_admin_select on public.orders;
create policy orders_owner_or_admin_select on public.orders for select to authenticated
using (user_id=(select auth.uid()) or public.is_admin());
create policy orders_admin_insert on public.orders for insert to authenticated with check (public.is_admin());
create policy orders_admin_update on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy orders_admin_delete on public.orders for delete to authenticated using (public.is_admin());

drop policy if exists order_items_admin_all on public.order_items;
drop policy if exists order_items_owner_or_admin_select on public.order_items;
create policy order_items_owner_or_admin_select on public.order_items for select to authenticated
using (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=(select auth.uid()) or public.is_admin())));
create policy order_items_admin_insert on public.order_items for insert to authenticated with check (public.is_admin());
create policy order_items_admin_update on public.order_items for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy order_items_admin_delete on public.order_items for delete to authenticated using (public.is_admin());

drop policy if exists order_history_admin_all on public.order_status_history;
drop policy if exists order_history_owner_or_admin_select on public.order_status_history;
create policy order_history_owner_or_admin_select on public.order_status_history for select to authenticated
using (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=(select auth.uid()) or public.is_admin())));
create policy order_history_admin_insert on public.order_status_history for insert to authenticated with check (public.is_admin());
create policy order_history_admin_update on public.order_status_history for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy order_history_admin_delete on public.order_status_history for delete to authenticated using (public.is_admin());

-- Banners: public active rows, admin can see inactive and manage.
drop policy if exists banners_admin_all on public.banners;
drop policy if exists banners_public_active on public.banners;
create policy banners_public_active on public.banners for select to anon,authenticated
using (is_active or public.is_admin());
create policy banners_admin_insert on public.banners for insert to authenticated with check (public.is_admin());
create policy banners_admin_update on public.banners for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy banners_admin_delete on public.banners for delete to authenticated using (public.is_admin());

-- is_admin is only meaningful for signed-in sessions; no anonymous RPC execution.
revoke execute on function public.is_admin() from anon,public;
grant execute on function public.is_admin() to authenticated;
