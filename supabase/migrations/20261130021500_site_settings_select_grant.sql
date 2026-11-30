-- Allow the storefront and authenticated admin app to read public store settings.
-- Row-level security remains enabled; the existing settings_public_read policy
-- continues to define which rows are visible.
GRANT SELECT ON TABLE public.site_settings TO anon, authenticated;
