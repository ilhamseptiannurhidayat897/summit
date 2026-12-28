-- SUMMIT hiking plans stage 2: join by code, leader controls, member list, and checklist.
-- Review and apply after 20261214020000_plan_access.sql.

alter table public.hiking_plans
  add column if not exists join_code_enabled boolean not null default true;

create or replace function public.is_plan_leader(p_plan_id uuid)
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
  )
  or exists (
    select 1
    from public.plan_members as memberships
    where memberships.plan_id = p_plan_id
      and memberships.user_id = (select auth.uid())
      and memberships.role = 'leader'::public.member_role
      and memberships.status = 'active'::public.member_status
  );
$function$;

create or replace function public.summit_plan_collaboration_ready()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.is_summit_member()
    and exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'hiking_plans'
        and column_name = 'join_code_enabled'
    );
$function$;

revoke all on function public.is_plan_leader(uuid) from public;
revoke all on function public.summit_plan_collaboration_ready() from public;
grant execute on function public.is_plan_leader(uuid) to authenticated;
grant execute on function public.summit_plan_collaboration_ready() to authenticated;

-- Allow active plan members to see other members in the same plan.
drop policy if exists "plan_members_read_self_or_creator" on public.plan_members;
drop policy if exists "plan_members_read_self_or_active_member" on public.plan_members;
create policy "plan_members_read_self_or_active_member"
  on public.plan_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_plan_creator(plan_id)
    or public.is_active_plan_member(plan_id)
  );

-- Checklist RLS: active plan members and leaders can view and collaborate on checklist items.
alter table public.plan_checklist_items enable row level security;

drop policy if exists "plan_checklist_select_by_active_member" on public.plan_checklist_items;
create policy "plan_checklist_select_by_active_member"
  on public.plan_checklist_items for select to authenticated
  using (
    public.is_summit_member()
    and (public.is_plan_leader(plan_id) or public.is_active_plan_member(plan_id))
  );

drop policy if exists "plan_checklist_insert_by_active_member" on public.plan_checklist_items;
create policy "plan_checklist_insert_by_active_member"
  on public.plan_checklist_items for insert to authenticated
  with check (
    public.is_summit_member()
    and (public.is_plan_leader(plan_id) or public.is_active_plan_member(plan_id))
    and (completed_by is null or completed_by = (select auth.uid()))
  );

drop policy if exists "plan_checklist_update_by_active_member" on public.plan_checklist_items;
create policy "plan_checklist_update_by_active_member"
  on public.plan_checklist_items for update to authenticated
  using (
    public.is_summit_member()
    and (public.is_plan_leader(plan_id) or public.is_active_plan_member(plan_id))
  )
  with check (
    public.is_summit_member()
    and (public.is_plan_leader(plan_id) or public.is_active_plan_member(plan_id))
    and (completed_by is null or completed_by = (select auth.uid()))
  );

drop policy if exists "plan_checklist_delete_by_active_member" on public.plan_checklist_items;
create policy "plan_checklist_delete_by_active_member"
  on public.plan_checklist_items for delete to authenticated
  using (
    public.is_summit_member()
    and (public.is_plan_leader(plan_id) or public.is_active_plan_member(plan_id))
  );

grant select, insert, update, delete on public.plan_checklist_items to authenticated;

-- Safe member list with minimal public profile fields (no email/phone/bio exposure).
create or replace function public.list_plan_members_with_profile(p_plan_id uuid)
returns table (
  id uuid,
  plan_id uuid,
  user_id uuid,
  role public.member_role,
  status public.member_status,
  joined_at timestamptz,
  display_name text,
  username text
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if not public.is_summit_member()
     or not (public.is_plan_leader(p_plan_id) or public.is_active_plan_member(p_plan_id)) then
    raise exception 'Plan access required' using errcode = '42501';
  end if;

  return query
  select
    memberships.id,
    memberships.plan_id,
    memberships.user_id,
    memberships.role,
    memberships.status,
    memberships.joined_at,
    profiles.display_name,
    profiles.username
  from public.plan_members as memberships
  left join public.profiles as profiles on profiles.id = memberships.user_id
  where memberships.plan_id = p_plan_id
    and memberships.status = 'active'::public.member_status
  order by memberships.role asc, memberships.joined_at asc;
end;
$function$;

-- Atomic join by unique code: locks the plan row to prevent max_members race conditions.
drop function if exists public.join_plan_by_code(text);
create function public.join_plan_by_code(p_join_code text)
returns table (
  plan_id uuid,
  outcome text
)
language plpgsql
security definer
set search_path = ''
as $function$
#variable_conflict use_column
declare
  v_user_id uuid := (select auth.uid());
  v_code text := upper(trim(coalesce(p_join_code, '')));
  v_plan public.hiking_plans%rowtype;
  v_existing public.plan_members%rowtype;
  v_active_count integer;
begin
  if v_user_id is null or not public.is_summit_member() then
    raise exception 'Member access required' using errcode = '42501';
  end if;

  if v_code = '' then
    return query select null::uuid, 'not_found'::text;
    return;
  end if;

  select *
  into v_plan
  from public.hiking_plans as plans
  where upper(plans.join_code) = v_code
  for update;

  if not found then
    return query select null::uuid, 'not_found'::text;
    return;
  end if;

  select *
  into v_existing
  from public.plan_members as memberships
  where memberships.plan_id = v_plan.id
    and memberships.user_id = v_user_id;

  if found and v_existing.status = 'active'::public.member_status then
    return query select v_plan.id, 'already_member'::text;
    return;
  end if;

  if not v_plan.join_code_enabled then
    return query select null::uuid, 'code_disabled'::text;
    return;
  end if;

  if v_plan.status <> 'planning'::public.plan_status then
    return query select null::uuid, 'plan_closed'::text;
    return;
  end if;

  select count(*)::integer
  into v_active_count
  from public.plan_members as memberships
  where memberships.plan_id = v_plan.id
    and memberships.status = 'active'::public.member_status;

  if v_active_count >= v_plan.max_members then
    return query select null::uuid, 'plan_full'::text;
    return;
  end if;

  insert into public.plan_members (plan_id, user_id, role, status, joined_at)
  values (v_plan.id, v_user_id, 'member'::public.member_role, 'active'::public.member_status, now())
  on conflict on constraint plan_members_plan_id_user_id_key do update
    set status = 'active'::public.member_status,
        joined_at = now();

  return query select v_plan.id, 'joined'::text;
end;
$function$;

drop function if exists public.rotate_plan_join_code(uuid);
create function public.rotate_plan_join_code(p_plan_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_new_code text;
  v_attempt integer := 0;
begin
  if not public.is_summit_member() or not public.is_plan_leader(p_plan_id) then
    raise exception 'Leader access required' using errcode = '42501';
  end if;

  loop
    v_attempt := v_attempt + 1;
    v_new_code := public.generate_plan_code();
    begin
      update public.hiking_plans
      set join_code = v_new_code,
          updated_at = now()
      where id = p_plan_id;
      return v_new_code;
    exception when unique_violation then
      if v_attempt >= 5 then
        raise;
      end if;
    end;
  end loop;
end;
$function$;

drop function if exists public.set_plan_join_code_enabled(uuid, boolean);
create function public.set_plan_join_code_enabled(p_plan_id uuid, p_enabled boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not public.is_summit_member() or not public.is_plan_leader(p_plan_id) then
    raise exception 'Leader access required' using errcode = '42501';
  end if;

  update public.hiking_plans
  set join_code_enabled = coalesce(p_enabled, false),
      updated_at = now()
  where id = p_plan_id;

  return coalesce(p_enabled, false);
end;
$function$;

drop function if exists public.update_plan_status(uuid, public.plan_status);
create function public.update_plan_status(p_plan_id uuid, p_status public.plan_status)
returns public.plan_status
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not public.is_summit_member() or not public.is_plan_leader(p_plan_id) then
    raise exception 'Leader access required' using errcode = '42501';
  end if;

  update public.hiking_plans
  set status = p_status,
      updated_at = now()
  where id = p_plan_id;

  return p_status;
end;
$function$;

drop function if exists public.leave_hiking_plan(uuid);
create function public.leave_hiking_plan(p_plan_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null or not public.is_summit_member() then
    raise exception 'Member access required' using errcode = '42501';
  end if;

  if public.is_plan_leader(p_plan_id) then
    raise exception 'Plan leader cannot leave the plan' using errcode = '42501';
  end if;

  update public.plan_members
  set status = 'left'::public.member_status
  where plan_id = p_plan_id
    and user_id = v_user_id
    and role <> 'leader'::public.member_role
    and status = 'active'::public.member_status;

  return found;
end;
$function$;

drop function if exists public.remove_plan_member(uuid, uuid);
create function public.remove_plan_member(p_plan_id uuid, p_target_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not public.is_summit_member() or not public.is_plan_leader(p_plan_id) then
    raise exception 'Leader access required' using errcode = '42501';
  end if;

  if p_target_user_id is null then
    return false;
  end if;

  update public.plan_members
  set status = 'left'::public.member_status
  where plan_id = p_plan_id
    and user_id = p_target_user_id
    and role <> 'leader'::public.member_role
    and status = 'active'::public.member_status;

  return found;
end;
$function$;

revoke all on function public.list_plan_members_with_profile(uuid) from public;
revoke all on function public.join_plan_by_code(text) from public;
revoke all on function public.rotate_plan_join_code(uuid) from public;
revoke all on function public.set_plan_join_code_enabled(uuid, boolean) from public;
revoke all on function public.update_plan_status(uuid, public.plan_status) from public;
revoke all on function public.leave_hiking_plan(uuid) from public;
revoke all on function public.remove_plan_member(uuid, uuid) from public;

grant execute on function public.list_plan_members_with_profile(uuid) to authenticated;
grant execute on function public.join_plan_by_code(text) to authenticated;
grant execute on function public.rotate_plan_join_code(uuid) to authenticated;
grant execute on function public.set_plan_join_code_enabled(uuid, boolean) to authenticated;
grant execute on function public.update_plan_status(uuid, public.plan_status) to authenticated;
grant execute on function public.leave_hiking_plan(uuid) to authenticated;
grant execute on function public.remove_plan_member(uuid, uuid) to authenticated;
