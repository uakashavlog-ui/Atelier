-- Demo catalog for storefront animation and product-gallery QA.
-- Every product is visibly marked TEST and uses dedicated DEMO-ANIM SKUs.
WITH demo_products (
  name, slug, description, details, category_slug, gender, price, sale_price,
  is_on_sale, sizes, colors, stock_quantity, sku, is_new, is_best_seller
) AS (
  VALUES
    ('TEST — Essential Cotton Tee', 'test-essential-cotton-tee',
     'TEST ITEM: A clean everyday cotton tee for checking product-card hover, image entrance, and product detail transitions.',
     'Demo listing only · Cotton blend · Machine wash cold',
     't-shirts', 'unisex', 2490::numeric, NULL::numeric, false,
     ARRAY['S','M','L','XL']::text[],
     '[{"name":"Off White","hex":"#EDE9E2"},{"name":"Black","hex":"#171717"}]'::jsonb,
     25, 'DEMO-ANIM-001', true, true),
    ('TEST — Relaxed Fleece Hoodie', 'test-relaxed-fleece-hoodie',
     'TEST ITEM: A relaxed fleece hoodie with multiple gallery images to test thumbnail selection and animated image changes.',
     'Demo listing only · Fleece fabric · Wash inside out',
     'hoodies', 'unisex', 4990::numeric, NULL::numeric, false,
     ARRAY['S','M','L','XL']::text[],
     '[{"name":"Stone","hex":"#B8B0A3"},{"name":"Charcoal","hex":"#414141"}]'::jsonb,
     18, 'DEMO-ANIM-002', true, false),
    ('TEST — Utility Denim Jacket', 'test-utility-denim-jacket',
     'TEST ITEM: A structured denim jacket for testing the product detail hero image and gallery interactions.',
     'Demo listing only · Denim · Spot clean',
     'jackets', 'men', 6990::numeric, NULL::numeric, false,
     ARRAY['S','M','L','XL']::text[],
     '[{"name":"Indigo","hex":"#34445A"}]'::jsonb,
     12, 'DEMO-ANIM-003', true, false),
    ('TEST — Everyday Baseball Cap', 'test-everyday-baseball-cap',
     'TEST ITEM: A simple cap to check category filters, cards, and quick product navigation.',
     'Demo listing only · Adjustable strap · One size',
     'caps', 'unisex', 1590::numeric, NULL::numeric, false,
     ARRAY['One Size']::text[],
     '[{"name":"Black","hex":"#171717"},{"name":"Sand","hex":"#C8B99F"}]'::jsonb,
     30, 'DEMO-ANIM-004', false, false),
    ('TEST — Street Runner Sneakers', 'test-street-runner-sneakers',
     'TEST ITEM: A footwear listing with shoe sizes for testing product cards and size selection.',
     'Demo listing only · Synthetic upper · Wipe clean',
     'shoes', 'unisex', 8490::numeric, 7490::numeric, true,
     ARRAY['40','41','42','43']::text[],
     '[{"name":"White","hex":"#F4F2ED"},{"name":"Black","hex":"#171717"}]'::jsonb,
     9, 'DEMO-ANIM-005', true, false),
    ('TEST — Minimal Crossbody Bag', 'test-minimal-crossbody-bag',
     'TEST ITEM: An accessories listing for checking category tiles, product image loading, and detail-page motion.',
     'Demo listing only · Faux leather · Wipe with soft cloth',
     'accessories', 'women', 3290::numeric, NULL::numeric, false,
     ARRAY['One Size']::text[],
     '[{"name":"Tan","hex":"#A87850"},{"name":"Black","hex":"#171717"}]'::jsonb,
     16, 'DEMO-ANIM-006', false, false)
),
inserted AS (
  INSERT INTO public.products (
    name, slug, description, details, category_id, gender, price, sale_price,
    is_on_sale, sizes, colors, stock_quantity, sku, is_published, is_new,
    is_best_seller, rating_avg, rating_count
  )
  SELECT
    d.name, d.slug, d.description, d.details, c.id, d.gender, d.price, d.sale_price,
    d.is_on_sale, d.sizes, d.colors, d.stock_quantity, d.sku, true, d.is_new,
    d.is_best_seller, 0, 0
  FROM demo_products d
  JOIN public.categories c ON c.slug = d.category_slug
  ON CONFLICT (slug) DO NOTHING
  RETURNING id, sku
),
all_demo_products AS (
  SELECT p.id, p.sku
  FROM public.products p
  WHERE p.sku IN (
    'DEMO-ANIM-001','DEMO-ANIM-002','DEMO-ANIM-003',
    'DEMO-ANIM-004','DEMO-ANIM-005','DEMO-ANIM-006'
  )
),
demo_images (sku, url, sort_order) AS (
  VALUES
    ('DEMO-ANIM-001','https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85',0),
    ('DEMO-ANIM-001','https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=1200&q=85',1),
    ('DEMO-ANIM-002','https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85',0),
    ('DEMO-ANIM-002','https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85',1),
    ('DEMO-ANIM-003','https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85',0),
    ('DEMO-ANIM-003','https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=85',1),
    ('DEMO-ANIM-004','https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=85',0),
    ('DEMO-ANIM-004','https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=1200&q=85',1),
    ('DEMO-ANIM-005','https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85',0),
    ('DEMO-ANIM-005','https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=85',1),
    ('DEMO-ANIM-006','https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85',0),
    ('DEMO-ANIM-006','https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85',1)
)
INSERT INTO public.product_images (product_id, url, sort_order)
SELECT p.id, i.url, i.sort_order
FROM all_demo_products p
JOIN demo_images i ON i.sku = p.sku
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images existing
  WHERE existing.product_id = p.id AND existing.url = i.url
);
