-- Liquid Focus (deneme 1) Supabase Schema
-- Minute-based study_sessions + Weekly Top 10 Rank RPCs

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(trim(username)) >= 2),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Authenticated users can view profiles"
  on public.profiles
  for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
begin
  v_username := nullif(trim(new.raw_user_meta_data ->> 'username'), '');
  if v_username is null then
    v_username := split_part(coalesce(new.email, 'kullanici'), '@', 1);
  end if;

  insert into public.profiles (id, username)
  values (new.id, v_username)
  on conflict (id) do nothing;

  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Study sessions table (stored in minutes)
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  duration_minutes integer not null check (duration_minutes > 0 and duration_minutes <= 1440),
  study_date date not null default (timezone('Europe/Istanbul', now()))::date,
  completed_at timestamptz not null default now()
);

create index if not exists idx_study_sessions_user_date
  on public.study_sessions (user_id, study_date);

create index if not exists idx_study_sessions_date
  on public.study_sessions (study_date);

alter table public.study_sessions enable row level security;

create policy "Users can view own study sessions"
  on public.study_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own study sessions"
  on public.study_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 4. Rank tier helper (based on total study minutes)
create or replace function public.get_rank_tier(total_min bigint)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when total_min >= 2400 then 'Efsane'   -- 40+ saat
    when total_min >= 900  then 'Usta'     -- 15+ saat
    when total_min >= 300  then 'Bilgin'   -- 5+ saat
    when total_min >= 60   then 'Odakçı'   -- 1+ saat
    else 'Çaylak'
  end;
$$;

-- 5. RPC: Weekly Top 10 Leaderboard (Monday-Sunday, Europe/Istanbul)
create or replace function public.get_weekly_top_10()
returns table (
  rank bigint,
  user_id uuid,
  username text,
  weekly_minutes bigint,
  total_minutes bigint,
  rank_tier text
)
language sql
security definer
set search_path = public
as $$
  with bounds as (
    select date_trunc('week', timezone('Europe/Istanbul', now()))::date as week_start
  ),
  user_totals as (
    select
      p.id as user_id,
      p.username,
      coalesce(sum(s.duration_minutes) filter (where s.study_date >= b.week_start), 0)::bigint as weekly_minutes,
      coalesce(sum(s.duration_minutes), 0)::bigint as total_minutes,
      p.created_at
    from public.profiles p
    cross join bounds b
    left join public.study_sessions s on s.user_id = p.id
    group by p.id, p.username, p.created_at
  )
  select
    row_number() over (order by ut.weekly_minutes desc, ut.total_minutes desc, ut.created_at asc) as rank,
    ut.user_id,
    ut.username,
    ut.weekly_minutes,
    ut.total_minutes,
    public.get_rank_tier(ut.total_minutes) as rank_tier
  from user_totals ut
  where ut.weekly_minutes > 0
  order by rank asc
  limit 10;
$$;

-- 6. RPC: Current user's daily, weekly, total stats & weekly rank
create or replace function public.get_my_study_stats()
returns table (
  daily_minutes bigint,
  weekly_minutes bigint,
  total_minutes bigint,
  weekly_rank bigint,
  rank_tier text
)
language sql
security definer
set search_path = public
as $$
  with bounds as (
    select
      (timezone('Europe/Istanbul', now()))::date as today_date,
      date_trunc('week', timezone('Europe/Istanbul', now()))::date as week_start
  ),
  all_weekly as (
    select
      p.id as user_id,
      coalesce(sum(s.duration_minutes) filter (where s.study_date >= b.week_start), 0)::bigint as weekly_minutes,
      coalesce(sum(s.duration_minutes) filter (where s.study_date = b.today_date), 0)::bigint as daily_minutes,
      coalesce(sum(s.duration_minutes), 0)::bigint as total_minutes,
      p.created_at
    from public.profiles p
    cross join bounds b
    left join public.study_sessions s on s.user_id = p.id
    group by p.id, p.created_at
  ),
  ranked as (
    select
      aw.*,
      case
        when aw.weekly_minutes > 0 then
          row_number() over (
            partition by (aw.weekly_minutes > 0)
            order by aw.weekly_minutes desc, aw.total_minutes desc, aw.created_at asc
          )
        else null
      end as weekly_rank
    from all_weekly aw
  )
  select
    r.daily_minutes,
    r.weekly_minutes,
    r.total_minutes,
    r.weekly_rank,
    public.get_rank_tier(r.total_minutes) as rank_tier
  from ranked r
  where r.user_id = (select auth.uid());
$$;

revoke execute on function public.get_weekly_top_10() from public, anon;
revoke execute on function public.get_my_study_stats() from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

grant execute on function public.get_weekly_top_10() to authenticated;
grant execute on function public.get_my_study_stats() to authenticated;
