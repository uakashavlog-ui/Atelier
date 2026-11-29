insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values
 ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp']),
 ('banners','banners',true,5242880,array['image/jpeg','image/png','image/webp']),
 ('branding','branding',true,5242880,array['image/jpeg','image/png','image/webp','image/svg+xml']),
 ('avatars','avatars',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy atelier_public_image_read on storage.objects for select to anon,authenticated
using (bucket_id in ('product-images','banners','branding','avatars'));
create policy atelier_admin_image_insert on storage.objects for insert to authenticated
with check (bucket_id in ('product-images','banners','branding') and public.is_admin());
create policy atelier_admin_image_update on storage.objects for update to authenticated
using (bucket_id in ('product-images','banners','branding') and public.is_admin())
with check (bucket_id in ('product-images','banners','branding') and public.is_admin());
create policy atelier_admin_image_delete on storage.objects for delete to authenticated
using (bucket_id in ('product-images','banners','branding') and public.is_admin());
create policy atelier_avatar_owner_insert on storage.objects for insert to authenticated
with check (bucket_id='avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy atelier_avatar_owner_update on storage.objects for update to authenticated
using (bucket_id='avatars' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy atelier_avatar_owner_delete on storage.objects for delete to authenticated
using (bucket_id='avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);

insert into public.profiles(id,full_name,email,role)
select id,split_part(email,'@',1),email,'admin'::public.app_role
from auth.users where lower(email)=lower('uakashafanny@gmail.com')
on conflict(id) do update set email=excluded.email,role='admin';

insert into public.site_settings(id,brand_name,whatsapp_number)
values(1,'[BRAND_NAME]','')
on conflict(id) do nothing;

insert into public.categories(name,slug,sort_order,is_active) values
 ('Men''s','mens',1,true),('Women''s','womens',2,true),('Caps','caps',3,true),
 ('Shoes','shoes',4,true),('Hoodies','hoodies',5,true),('Jackets','jackets',6,true),
 ('T-Shirts','t-shirts',7,true),('Accessories','accessories',8,true),
 ('Sale','sale',9,true),('New Arrivals','new-arrivals',10,true)
on conflict(slug) do nothing;

insert into public.banners(image_url,title,subtitle,button_text,button_link,sort_order,is_active)
select 'https://placehold.co/1600x700/png?text=Sample+Banner+1','Sample Banner 1','Replace this placeholder with your campaign artwork','Shop Now','/category/mens',1,true
where not exists(select 1 from public.banners);
insert into public.banners(image_url,title,subtitle,button_text,button_link,sort_order,is_active)
select 'https://placehold.co/1600x700/png?text=Sample+Banner+2','Sample Banner 2','Sample content — replace before launch','Explore','/category/womens',2,true
where (select count(*) from public.banners)<2;
insert into public.banners(image_url,title,subtitle,button_text,button_link,sort_order,is_active)
select 'https://placehold.co/1600x700/png?text=Sample+Banner+3','Sample Banner 3','Placeholder banner image','View Collection','/category/new-arrivals',3,true
where (select count(*) from public.banners)<3;

with sample(name,slug,description,details,category_slug,gender,price,sale_price,is_on_sale,sizes,stock_quantity,sku,is_new,is_best_seller) as (
 values
 ('Sample Classic Tee','sample-classic-tee','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','t-shirts','unisex',1499::numeric,null::numeric,false,array['S','M','L','XL'],20,'SAMPLE-001',true,true),
 ('Sample Oversized Tee','sample-oversized-tee','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','t-shirts','men',1899,null,false,array['S','M','L','XL'],18,'SAMPLE-002',true,false),
 ('Sample Essential Hoodie','sample-essential-hoodie','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','hoodies','unisex',3499,2999,true,array['M','L','XL'],12,'SAMPLE-003',false,true),
 ('Sample Zip Hoodie','sample-zip-hoodie','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','hoodies','men',3999,null,false,array['M','L','XL'],10,'SAMPLE-004',true,false),
 ('Sample Denim Jacket','sample-denim-jacket','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','jackets','men',5499,null,false,array['M','L','XL'],8,'SAMPLE-005',false,false),
 ('Sample Utility Jacket','sample-utility-jacket','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','jackets','women',4999,4499,true,array['S','M','L'],7,'SAMPLE-006',true,false),
 ('Sample Everyday Sneakers','sample-everyday-sneakers','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','shoes','unisex',5999,null,false,array['40','41','42','43','44'],9,'SAMPLE-007',false,true),
 ('Sample Street Cap','sample-street-cap','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','caps','unisex',999,null,false,array['One Size'],25,'SAMPLE-008',true,false),
 ('Sample Crossbody Bag','sample-crossbody-bag','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','accessories','unisex',2299,null,false,array['One Size'],14,'SAMPLE-009',false,false),
 ('Sample Women''s Tee','sample-womens-tee','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','t-shirts','women',1599,null,false,array['S','M','L'],16,'SAMPLE-010',true,false),
 ('Sample Women''s Hoodie','sample-womens-hoodie','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','hoodies','women',3299,null,false,array['S','M','L'],11,'SAMPLE-011',false,false),
 ('Sample Canvas Tote','sample-canvas-tote','SAMPLE PRODUCT — replace details and image before launch','Placeholder product data','accessories','women',1299,null,false,array['One Size'],30,'SAMPLE-012',false,false)
)
insert into public.products(name,slug,description,details,category_id,gender,price,sale_price,is_on_sale,sizes,colors,stock_quantity,sku,is_published,is_new,is_best_seller)
select s.name,s.slug,s.description,s.details,c.id,s.gender,s.price,s.sale_price,s.is_on_sale,s.sizes,
 '[{"name":"Black","hex":"#111111"},{"name":"White","hex":"#F5F5F5"}]'::jsonb,s.stock_quantity,s.sku,true,s.is_new,s.is_best_seller
from sample s join public.categories c on c.slug=s.category_slug
on conflict(slug) do nothing;

insert into public.product_images(product_id,url,sort_order)
select p.id,'https://placehold.co/900x1200/png?text='||replace(p.name,' ','+'),0
from public.products p where p.sku like 'SAMPLE-%'
and not exists(select 1 from public.product_images i where i.product_id=p.id);

insert into public.coupons(code,type,value,min_order_amount,usage_limit,is_active)
values('WELCOME10','percentage',10,1500,null,true)
on conflict(code) do nothing;
