-- Storage upsert needs SELECT as well as INSERT and UPDATE.
-- Public buckets still have public object downloads; these policies do not grant anon listing.
create policy atelier_admin_image_select on storage.objects for select to authenticated
using (bucket_id in ('product-images','banners','branding') and public.is_admin());
create policy atelier_avatar_owner_select on storage.objects for select to authenticated
using (bucket_id='avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);
