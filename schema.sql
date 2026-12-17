-- Cole no SQL Editor do Supabase e clique em Run.
create table if not exists public.contas (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create table if not exists public.perfil (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sub jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.contas enable row level security;
alter table public.perfil enable row level security;
alter table public.push_subs enable row level security;

drop policy if exists "contas_do_dono" on public.contas;
create policy "contas_do_dono" on public.contas for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "perfil_do_dono" on public.perfil;
create policy "perfil_do_dono" on public.perfil for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "push_do_dono" on public.push_subs;
create policy "push_do_dono" on public.push_subs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
