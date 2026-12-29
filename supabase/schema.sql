-- FORME V2 schema. Run this entire file in Supabase SQL Editor.
-- Every user-owned table has RLS enabled and policies scoped to auth.uid().

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_forme on auth.users;
create trigger on_auth_user_created_forme
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_on date not null default current_date,
  title text not null,
  exercise_name text not null,
  sets integer not null check (sets > 0 and sets <= 100),
  reps integer not null check (reps > 0 and reps <= 1000),
  weight_kg numeric(7,2) not null default 0 check (weight_kg >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_on date not null default current_date,
  weight_kg numeric(6,2) not null check (weight_kg > 0 and weight_kg < 1000),
  waist_cm numeric(6,2) check (waist_cm > 0 and waist_cm < 500),
  chest_cm numeric(6,2) check (chest_cm > 0 and chest_cm < 500),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  focus text not null default 'General fitness',
  start_weight_kg numeric(6,2) not null check (start_weight_kg > 0),
  target_weight_kg numeric(6,2) not null check (target_weight_kg > 0),
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nutrition_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_on date not null default current_date,
  meal_name text not null,
  calories integer check (calories >= 0 and calories <= 20000),
  protein_g numeric(7,2) check (protein_g >= 0 and protein_g <= 1000),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_on date not null default current_date,
  amount_ml integer not null check (amount_ml > 0 and amount_ml <= 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists workouts_user_date_idx on public.workouts(user_id, recorded_on desc);
create index if not exists body_metrics_user_date_idx on public.body_metrics(user_id, recorded_on desc);
create index if not exists goals_user_date_idx on public.goals(user_id, created_at desc);
create index if not exists nutrition_user_date_idx on public.nutrition_logs(user_id, recorded_on desc);
create index if not exists water_user_date_idx on public.water_logs(user_id, recorded_on desc);

alter table public.profiles enable row level security;
alter table public.workouts enable row level security;
alter table public.body_metrics enable row level security;
alter table public.goals enable row level security;
alter table public.nutrition_logs enable row level security;
alter table public.water_logs enable row level security;

-- Profiles: users can only read/update their own profile.
drop policy if exists "profile_select_own" on public.profiles;
create policy "profile_select_own" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Private row ownership policies for every fitness table.
do $$
declare t text;
begin
  foreach t in array array['workouts','body_metrics','goals','nutrition_logs','water_logs']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_select_own', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = (select auth.uid()))', t || '_select_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_own', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = (select auth.uid()))', t || '_insert_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_update_own', t);
    execute format('create policy %I on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t || '_update_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_own', t);
    execute format('create policy %I on public.%I for delete to authenticated using (user_id = (select auth.uid()))', t || '_delete_own', t);
  end loop;
end $$;

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.workouts, public.body_metrics, public.goals, public.nutrition_logs, public.water_logs to authenticated;
