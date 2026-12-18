create table public.pro_test_access_grants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  note text not null default '' check (length(note) <= 256),
  created_at timestamptz not null default now()
);

alter table public.pro_test_access_grants enable row level security;

revoke all on table public.pro_test_access_grants from public, anon, authenticated;
grant select on table public.pro_test_access_grants to authenticated;

create policy pro_test_access_grants_select_own
  on public.pro_test_access_grants
  for select
  to authenticated
  using ((select auth.uid()) = user_id);
