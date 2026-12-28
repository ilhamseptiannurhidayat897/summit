begin;

alter table public.hiking_journals enable row level security;

revoke all on public.hiking_journals from anon, authenticated;
grant select, insert, update on public.hiking_journals to authenticated;

drop policy if exists "journals_select_own" on public.hiking_journals;
create policy "journals_select_own"
  on public.hiking_journals for select to authenticated
  using (user_id = (select auth.uid()) and public.is_summit_member());

drop policy if exists "journals_insert_own" on public.hiking_journals;
create policy "journals_insert_own"
  on public.hiking_journals for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.is_summit_member()
    and (plan_id is null
      or public.is_plan_creator(plan_id)
      or public.is_active_plan_member(plan_id))
  );

drop policy if exists "journals_update_own" on public.hiking_journals;
create policy "journals_update_own"
  on public.hiking_journals for update to authenticated
  using (user_id = (select auth.uid()) and public.is_summit_member())
  with check (
    user_id = (select auth.uid())
    and public.is_summit_member()
    and (plan_id is null
      or public.is_plan_creator(plan_id)
      or public.is_active_plan_member(plan_id))
  );

create index if not exists hiking_journals_user_date_idx
  on public.hiking_journals (user_id, entry_date desc);

commit;
