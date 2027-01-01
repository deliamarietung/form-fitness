-- Run once in Supabase SQL Editor. Safe to rerun.
-- Only the currently authenticated account can access its own snapshot.
create table if not exists public.form_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.form_snapshots enable row level security;
revoke all on public.form_snapshots from anon, public;
grant select, insert, update on public.form_snapshots to authenticated;
drop policy if exists "Read own FORM snapshot" on public.form_snapshots;
create policy "Read own FORM snapshot" on public.form_snapshots for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own FORM snapshot" on public.form_snapshots;
create policy "Create own FORM snapshot" on public.form_snapshots for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own FORM snapshot" on public.form_snapshots;
create policy "Update own FORM snapshot" on public.form_snapshots for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Optimistic concurrency: never overwrite a backup that changed after it was read.
create or replace function public.save_form_snapshot(p_state jsonb, p_expected_revision integer)
returns integer language plpgsql security invoker set search_path = '' as $$
declare new_revision integer;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if jsonb_typeof(p_state) is distinct from 'object' or p_state->>'version' is distinct from '1' then
    raise exception 'Invalid FORM backup';
  end if;
  if p_expected_revision = 0 then
    insert into public.form_snapshots(user_id, state, revision)
    values(auth.uid(), p_state, 1) on conflict(user_id) do nothing returning revision into new_revision;
  else
    update public.form_snapshots set state=p_state, revision=revision+1, updated_at=now()
    where user_id=auth.uid() and revision=p_expected_revision returning revision into new_revision;
  end if;
  if new_revision is null then raise exception 'Backup changed on another device. Refresh it before backing up again.'; end if;
  return new_revision;
end;
$$;
revoke all on function public.save_form_snapshot(jsonb, integer) from public, anon;
grant execute on function public.save_form_snapshot(jsonb, integer) to authenticated;
