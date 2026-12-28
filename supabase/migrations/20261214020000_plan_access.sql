-- SUMMIT hiking plans: local draft only. Review this migration before applying it.
-- It does not configure Storage or implement joining by code; those belong to a later reviewed step.

create or replace function public.is_summit_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.user_roles as roles
    where roles.user_id = (select auth.uid())
      and roles.role in ('member'::public.app_role, 'admin'::public.app_role)
  );
$function$;

create or replace function public.is_active_plan_member(p_plan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.plan_members as memberships
    where memberships.plan_id = p_plan_id
      and memberships.user_id = (select auth.uid())
      and memberships.status = 'active'::public.member_status
  );
$function$;

create or replace function public.is_plan_creator(p_plan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.hiking_plans as plans
    where plans.id = p_plan_id
      and plans.created_by = (select auth.uid())
  );
$function$;

create or replace function public.summit_plan_access_ready()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.is_summit_member();
$function$;

revoke all on function public.is_summit_member() from public;
revoke all on function public.is_active_plan_member(uuid) from public;
revoke all on function public.is_plan_creator(uuid) from public;
revoke all on function public.summit_plan_access_ready() from public;
grant execute on function public.is_summit_member() to authenticated;
grant execute on function public.is_active_plan_member(uuid) to authenticated;
grant execute on function public.is_plan_creator(uuid) to authenticated;
grant execute on function public.summit_plan_access_ready() to authenticated;

create or replace function public.add_plan_creator_as_leader()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.plan_members (plan_id, user_id, role, status)
  values (new.id, new.created_by, 'leader'::public.member_role, 'active'::public.member_status)
  on conflict (plan_id, user_id) do nothing;
  return new;
end;
$function$;

revoke all on function public.add_plan_creator_as_leader() from public;

drop trigger if exists on_hiking_plan_created_add_leader on public.hiking_plans;
create trigger on_hiking_plan_created_add_leader
  after insert on public.hiking_plans
  for each row execute function public.add_plan_creator_as_leader();

alter table public.mountains enable row level security;
alter table public.hiking_routes enable row level security;
alter table public.hiking_plans enable row level security;
alter table public.plan_members enable row level security;

drop policy if exists "published_mountains_read_by_members" on public.mountains;
create policy "published_mountains_read_by_members"
  on public.mountains for select to authenticated
  using (status = 'published'::public.mountain_status and public.is_summit_member());

drop policy if exists "published_routes_read_by_members" on public.hiking_routes;
create policy "published_routes_read_by_members"
  on public.hiking_routes for select to authenticated
  using (status = 'published'::public.mountain_status and public.is_summit_member());

drop policy if exists "plans_read_creator_or_active_member" on public.hiking_plans;
create policy "plans_read_creator_or_active_member"
  on public.hiking_plans for select to authenticated
  using (created_by = (select auth.uid()) or public.is_active_plan_member(id));

drop policy if exists "plans_create_for_self_with_published_route" on public.hiking_plans;
create policy "plans_create_for_self_with_published_route"
  on public.hiking_plans for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and public.is_summit_member()
    and exists (
      select 1 from public.mountains as mountains
      where mountains.id = hiking_plans.mountain_id
        and mountains.status = 'published'::public.mountain_status
    )
    and (
      hiking_plans.route_id is null
      or exists (
        select 1 from public.hiking_routes as routes
        where routes.id = hiking_plans.route_id
          and routes.mountain_id = hiking_plans.mountain_id
          and routes.status = 'published'::public.mountain_status
      )
    )
  );

drop policy if exists "plan_members_read_self_or_creator" on public.plan_members;
create policy "plan_members_read_self_or_creator"
  on public.plan_members for select to authenticated
  using (user_id = (select auth.uid()) or public.is_plan_creator(plan_id));

grant select on public.mountains, public.hiking_routes to authenticated;
grant select, insert on public.hiking_plans to authenticated;
grant select on public.plan_members to authenticated;
