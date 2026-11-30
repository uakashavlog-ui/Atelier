-- Public storefront RLS policies call is_admin() to allow admin overrides.
-- Permit anon to execute the guarded predicate without exposing admin data.
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
