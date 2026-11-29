drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update to authenticated
using (id=(select auth.uid()))
with check (id=(select auth.uid()) and role=(select p.role from public.profiles p where p.id=(select auth.uid())));

create or replace function public.prevent_profile_role_change()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
 if new.role is distinct from old.role and not public.is_admin() then
  raise exception 'Profile role cannot be changed by customers' using errcode='42501';
 end if;
 return new;
end $$;
create trigger profiles_prevent_role_change before update on public.profiles
for each row execute function public.prevent_profile_role_change();

revoke all on public.site_settings from anon,authenticated;
grant select (
 id,brand_name,logo_url,favicon_url,whatsapp_number,phone,email,address,city,google_maps_link,
 instagram_url,facebook_url,tiktok_url,announcement_text,announcement_enabled,free_shipping_min,
 shipping_fee,whatsapp_order_template,updated_at
) on public.site_settings to anon,authenticated;
grant update on public.site_settings to authenticated;

grant insert,update,delete on public.categories,public.products,public.product_images,public.reviews,
 public.wishlist_items,public.addresses,public.orders,public.order_items,public.order_status_history,
 public.coupons,public.banners to authenticated;
grant select on public.newsletter_subscribers to authenticated;
grant select,insert on public.newsletter_subscribers to anon,authenticated;
grant usage,select on all sequences in schema public to authenticated;

revoke all on function public.is_admin() from public;
revoke all on function public.validate_coupon(text,numeric) from public;
revoke all on function public.place_order(jsonb) from public;
revoke all on function public.get_order_public(text,text) from public;
revoke all on function public.cancel_order_restore_stock(uuid) from public;
revoke all on function public.admin_dashboard_stats() from public;
revoke all on function public.admin_revenue_last_30_days() from public;
revoke all on function public.admin_order_status_counts() from public;
revoke all on function public.handle_new_user() from public;
revoke all on function public.record_order_status_history() from public;
revoke all on function public.refresh_product_rating() from public;
revoke all on function public.prevent_profile_role_change() from public;
revoke all on function public.generate_order_number() from public;
revoke all on function public.set_updated_at() from public;
drop policy if exists atelier_public_image_read on storage.objects;