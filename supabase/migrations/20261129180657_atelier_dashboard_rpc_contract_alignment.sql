create or replace function public.admin_dashboard_stats()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp
as $$
begin
 if not public.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 return jsonb_build_object(
  'total_orders',(select count(*) from public.orders),
  'total_revenue',(select coalesce(sum(total),0) from public.orders where status<>'cancelled'),
  'total_products',(select count(*) from public.products),
  'total_customers',(select count(*) from public.profiles where role='customer'),
  'low_stock_count',(select count(*) from public.products where stock_quantity<=5)
 );
end $$;
revoke execute on function public.admin_dashboard_stats() from anon,public;
grant execute on function public.admin_dashboard_stats() to authenticated;