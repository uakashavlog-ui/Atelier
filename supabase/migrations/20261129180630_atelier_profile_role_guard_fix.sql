create or replace function public.prevent_profile_role_change()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
 if (select auth.uid()) is not null
    and new.role is distinct from old.role
    and not public.is_admin() then
  raise exception 'Profile role cannot be changed by customers' using errcode='42501';
 end if;
 return new;
end $$;
revoke execute on function public.prevent_profile_role_change() from anon,authenticated,public;