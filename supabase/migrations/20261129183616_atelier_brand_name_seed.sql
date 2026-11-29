-- Set the initial storefront brand only when the schema placeholder is still present.
UPDATE public.site_settings
SET brand_name = 'Atelier PK'
WHERE id = 1
  AND (
    brand_name IS NULL
    OR btrim(brand_name) = ''
    OR brand_name = '[BRAND_NAME]'
  );
