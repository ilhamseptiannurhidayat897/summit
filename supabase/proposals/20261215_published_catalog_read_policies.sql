-- PROPOSAL ONLY — apply only after the owner approves and live policies are checked.
-- Adds member SELECT access to published catalog records only.
-- Does not drop, replace, or loosen any existing policy; existing names are skipped.

do $do$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'mountains'
      and policyname = 'published_mountains_read_by_members'
  ) then
    execute $policy$
      create policy "published_mountains_read_by_members"
      on public.mountains for select to authenticated
      using (
        public.is_summit_member()
        and status = 'published'::public.mountain_status
      )
    $policy$;
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'hiking_routes'
      and policyname = 'published_hiking_routes_read_by_members'
  ) then
    execute $policy$
      create policy "published_hiking_routes_read_by_members"
      on public.hiking_routes for select to authenticated
      using (
        public.is_summit_member()
        and status = 'published'::public.mountain_status
        and exists (
          select 1 from public.mountains as parent_mountain
          where parent_mountain.id = hiking_routes.mountain_id
            and parent_mountain.status = 'published'::public.mountain_status
        )
      )
    $policy$;
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'mountain_sources'
      and policyname = 'published_mountain_sources_read_by_members'
  ) then
    execute $policy$
      create policy "published_mountain_sources_read_by_members"
      on public.mountain_sources for select to authenticated
      using (
        public.is_summit_member()
        and exists (
          select 1 from public.mountains as parent_mountain
          where parent_mountain.id = mountain_sources.mountain_id
            and parent_mountain.status = 'published'::public.mountain_status
        )
      )
    $policy$;
  end if;
end
$do$;
