-- admin_customers_view is an admin-only API surface.
-- Keep security_invoker so underlying profiles/orders RLS remains in force.
create or replace view public.admin_customers_view
with (security_invoker = true)
as
select
  p.id,
  p.full_name,
  p.email,
  p.phone,
  p.avatar_url,
  p.created_at as joined_at,
  count(o.id) as orders_count,
  coalesce(sum(o.total) filter (where o.status <> 'cancelled'::order_status), 0::numeric)::numeric(10,2) as total_spent
from public.profiles p
left join public.orders o on o.user_id = p.id
where p.role = 'customer'::app_role
  and public.is_admin()
group by p.id;

revoke all on table public.admin_customers_view from public, anon;
grant select on table public.admin_customers_view to authenticated, service_role;
