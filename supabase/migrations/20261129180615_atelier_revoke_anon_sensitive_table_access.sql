revoke all on public.profiles,public.wishlist_items,public.addresses,
 public.orders,public.order_items,public.order_status_history,public.coupons from anon;
grant select on public.profiles to authenticated;
grant select,insert,update,delete on public.wishlist_items,public.addresses to authenticated;
grant select on public.orders,public.order_items,public.order_status_history to authenticated;
grant insert,update,delete on public.orders,public.order_items,public.order_status_history,public.coupons to authenticated;
grant select,insert,update,delete on public.coupons to authenticated;