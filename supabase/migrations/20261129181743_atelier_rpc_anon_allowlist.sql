-- Restrict public/anonymous RPC execution to the three intentional storefront endpoints.
-- Keep authenticated access for admin/customer flows; the functions retain their internal role checks.
revoke execute on function public.place_order(jsonb) from public;
revoke execute on function public.validate_coupon(text, numeric) from public;
revoke execute on function public.get_order_public(text, text) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;
grant execute on function public.validate_coupon(text, numeric) to anon, authenticated;
grant execute on function public.get_order_public(text, text) to anon, authenticated;

revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.admin_dashboard_stats() from public, anon;
revoke execute on function public.admin_revenue_last_30_days() from public, anon;
revoke execute on function public.admin_order_status_counts() from public, anon;
revoke execute on function public.cancel_order_restore_stock(uuid) from public, anon;

-- This maintenance helper must never be callable from the Data API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- FK indexes requested by the project already exist:
-- order_items_product_id_idx, reviews_user_id_idx, wishlist_items_product_id_idx.
-- Do not drop or rebuild any existing index.
