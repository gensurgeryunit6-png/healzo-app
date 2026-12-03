-- Healzo: account and data deletion (Google Play / App Store requirement).
-- Applied to the Healzo Supabase project on 2026-12-02. Safe to re-run.

-- Parent deletes the whole family: children, logs, rewards, every phone's account and their kit orders.
create or replace function public.hz_delete_family()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  fam uuid;
  member_ids uuid[];
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select family_id into fam from hz_members where user_id = auth.uid() and role = 'parent';
  if fam is null then raise exception 'parents only'; end if;

  select coalesce(array_agg(user_id), '{}') into member_ids from hz_members where family_id = fam;

  delete from hz_redemptions   where family_id = fam;
  delete from hz_activity_logs where family_id = fam;
  delete from hz_sessions      where family_id = fam;
  delete from hz_rewards       where family_id = fam;
  delete from hz_members       where family_id = fam;
  delete from hz_children      where family_id = fam;
  delete from hz_families      where id = fam;
  delete from hz_orders        where user_id = any(member_ids);
  delete from auth.users       where id = any(member_ids);
end;
$$;

-- Parent removes one child: their logs, redemptions, and the child's phone account.
create or replace function public.hz_remove_child(p_child uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  fam uuid;
  child_users uuid[];
begin
  if not hz_is_parent() then raise exception 'parents only'; end if;
  fam := hz_my_family();
  if not exists (select 1 from hz_children where id = p_child and family_id = fam) then
    raise exception 'child not found';
  end if;

  select coalesce(array_agg(user_id), '{}') into child_users from hz_members where child_id = p_child;

  delete from hz_redemptions   where child_id = p_child;
  delete from hz_activity_logs where child_id = p_child;
  delete from hz_sessions      where child_id = p_child;
  delete from hz_members       where child_id = p_child;
  delete from hz_children      where id = p_child;
  delete from hz_orders        where user_id = any(child_users);
  delete from auth.users       where id = any(child_users);
end;
$$;

-- Any member deletes their own phone's account and data (and leaves the family).
create or replace function public.hz_delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from hz_members where user_id = auth.uid();
  delete from hz_orders  where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.hz_delete_family() from public, anon;
revoke all on function public.hz_remove_child(uuid) from public, anon;
revoke all on function public.hz_delete_my_account() from public, anon;
grant execute on function public.hz_delete_family() to authenticated;
grant execute on function public.hz_remove_child(uuid) to authenticated;
grant execute on function public.hz_delete_my_account() to authenticated;
