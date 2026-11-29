create schema if not exists extensions;
alter extension pg_trgm set schema extensions;

revoke execute on function public.admin_dashboard_stats() from anon,public;
revoke execute on function public.admin_revenue_last_30_days() from anon,public;
revoke execute on function public.admin_order_status_counts() from anon,public;
revoke execute on function public.cancel_order_restore_stock(uuid) from anon,public;
revoke execute on function public.handle_new_user() from anon,authenticated,public;
revoke execute on function public.record_order_status_history() from anon,authenticated,public;
revoke execute on function public.refresh_product_rating() from anon,authenticated,public;
revoke execute on function public.prevent_profile_role_change() from anon,authenticated,public;
revoke execute on function public.generate_order_number() from anon,authenticated,public;
revoke execute on function public.set_updated_at() from anon,authenticated,public;
grant execute on function public.admin_dashboard_stats() to authenticated;
grant execute on function public.admin_revenue_last_30_days() to authenticated;
grant execute on function public.admin_order_status_counts() to authenticated;
grant execute on function public.cancel_order_restore_stock(uuid) to authenticated;