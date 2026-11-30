-- Add two gallery frames per animation demo product.
INSERT INTO public.product_images (product_id, url, sort_order)
SELECT p.id, images.url, images.sort_order
FROM public.products p
JOIN (VALUES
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
) AS images(sku,url,sort_order) ON images.sku = p.sku
WHERE p.sku LIKE 'DEMO-ANIM-%'
AND NOT EXISTS (
  SELECT 1 FROM public.product_images existing
  WHERE existing.product_id = p.id AND existing.url = images.url
);
