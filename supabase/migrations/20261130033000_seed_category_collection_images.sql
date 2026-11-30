-- Populate category photography used by the storefront's Shop by Category grid.
UPDATE public.categories
SET image_url = CASE slug
  WHEN 'mens' THEN 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85'
  WHEN 'womens' THEN 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85'
  WHEN 'caps' THEN 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1200&q=85'
  WHEN 'shoes' THEN 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=85'
  WHEN 'hoodies' THEN 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85'
  WHEN 'jackets' THEN 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85'
  WHEN 't-shirts' THEN 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85'
  WHEN 'accessories' THEN 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85'
  WHEN 'sale' THEN 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=85'
  WHEN 'new-arrivals' THEN 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85'
  ELSE image_url
END
WHERE slug IN ('mens','womens','caps','shoes','hoodies','jackets','t-shirts','accessories','sale','new-arrivals');
