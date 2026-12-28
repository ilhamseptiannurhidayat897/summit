-- SUMMIT member approval
-- Review and apply this migration only after selecting the initial admin.

-- New Auth users get a profile but stay pending until an admin grants `member`.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$function$;

create or replace function public.has_app_role(
  p_user_id uuid,
  p_role public.app_role
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.user_roles as roles
    where roles.user_id = p_user_id
      and roles.role = p_role
  );
$function$;

revoke all on function public.has_app_role(uuid, public.app_role) from public;
grant execute on function public.has_app_role(uuid, public.app_role) to authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

drop policy if exists "profiles_read_self_or_admin" on public.profiles;
create policy "profiles_read_self_or_admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.has_app_role((select auth.uid()), 'admin'::public.app_role));

drop policy if exists "user_roles_read_self_or_admin" on public.user_roles;
create policy "user_roles_read_self_or_admin"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_app_role((select auth.uid()), 'admin'::public.app_role));

drop policy if exists "user_roles_admin_grants_member" on public.user_roles;
create policy "user_roles_admin_grants_member"
  on public.user_roles for insert to authenticated
  with check (
    public.has_app_role((select auth.uid()), 'admin'::public.app_role)
    and role = 'member'::public.app_role
  );

grant select on public.profiles to authenticated;
grant select, insert on public.user_roles to authenticated;

create or replace function public.list_pending_members()
returns table (
  user_id uuid,
  email text,
  display_name text,
  username text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not public.has_app_role((select auth.uid()), 'admin'::public.app_role) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  return query
  select profiles.id, auth_users.email::text, profiles.display_name,
         profiles.username, profiles.created_at
  from public.profiles as profiles
  join auth.users as auth_users on auth_users.id = profiles.id
  where not exists (
    select 1
    from public.user_roles as roles
    where roles.user_id = profiles.id
  )
  order by profiles.created_at asc;
end;
$function$;

revoke all on function public.list_pending_members() from public;
grant execute on function public.list_pending_members() to authenticated;
