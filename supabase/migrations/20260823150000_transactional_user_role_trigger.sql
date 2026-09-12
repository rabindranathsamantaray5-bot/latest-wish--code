-- Make profile and initial role creation part of the auth.users insert
-- transaction. If either insert fails, Supabase Auth rolls back the user too.
-- app_metadata is intentionally used instead of user_metadata: users can
-- control user_metadata, while app_metadata is controlled by trusted Admin API
-- calls only.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (
    new.id,
    case
      when new.raw_app_meta_data->>'app_role' = 'admin' then 'admin'::public.app_role
      else 'user'::public.app_role
    end
  )
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to service_role;
