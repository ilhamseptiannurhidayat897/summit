-- SUMMIT admin mountain catalog management and mountain_sources read access.
-- Review and apply in Supabase SQL Editor.

create or replace function public.summit_admin_mountains_ready()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.has_app_role((select auth.uid()), 'admin'::public.app_role)
    and exists (
      select 1
      from pg_policies
      where schemaname = 'public'
        and tablename = 'mountains'
        and policyname = 'admin_mountains_all'
    );
$function$;

revoke all on function public.summit_admin_mountains_ready() from public;
grant execute on function public.summit_admin_mountains_ready() to authenticated;

alter table public.mountains enable row level security;
alter table public.hiking_routes enable row level security;
alter table public.mountain_sources enable row level security;

drop policy if exists "admin_mountains_all" on public.mountains;
create policy "admin_mountains_all"
  on public.mountains for all to authenticated
  using (public.has_app_role((select auth.uid()), 'admin'::public.app_role))
  with check (public.has_app_role((select auth.uid()), 'admin'::public.app_role));

drop policy if exists "admin_hiking_routes_all" on public.hiking_routes;
create policy "admin_hiking_routes_all"
  on public.hiking_routes for all to authenticated
  using (public.has_app_role((select auth.uid()), 'admin'::public.app_role))
  with check (public.has_app_role((select auth.uid()), 'admin'::public.app_role));

drop policy if exists "published_mountain_sources_read_by_members" on public.mountain_sources;
create policy "published_mountain_sources_read_by_members"
  on public.mountain_sources for select to authenticated
  using (
    public.is_summit_member()
    and exists (
      select 1
      from public.mountains as mountains
      where mountains.id = mountain_sources.mountain_id
        and mountains.status = 'published'::public.mountain_status
    )
  );

drop policy if exists "admin_mountain_sources_all" on public.mountain_sources;
create policy "admin_mountain_sources_all"
  on public.mountain_sources for all to authenticated
  using (public.has_app_role((select auth.uid()), 'admin'::public.app_role))
  with check (public.has_app_role((select auth.uid()), 'admin'::public.app_role));

grant select, insert, update, delete on public.mountains to authenticated;
grant select, insert, update, delete on public.hiking_routes to authenticated;
grant select, insert, update, delete on public.mountain_sources to authenticated;
