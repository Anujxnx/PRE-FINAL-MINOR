create table if not exists public.career_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  basic_information jsonb not null default '{}'::jsonb,
  interests_preferences jsonb not null default '{}'::jsonb,
  skills_proficiencies jsonb not null default '{}'::jsonb,
  career_preferences jsonb not null default '{}'::jsonb,
  goals_constraints jsonb not null default '{}'::jsonb,
  family_perspectives jsonb not null default '{}'::jsonb,
  onboarding_completed boolean not null default false,
  current_step smallint not null default 1 check (current_step between 1 and 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint career_profiles_sections_are_objects check (
    jsonb_typeof(basic_information) = 'object'
    and jsonb_typeof(interests_preferences) = 'object'
    and jsonb_typeof(skills_proficiencies) = 'object'
    and jsonb_typeof(career_preferences) = 'object'
    and jsonb_typeof(goals_constraints) = 'object'
    and jsonb_typeof(family_perspectives) = 'object'
  )
);

alter table public.career_profiles enable row level security;

grant select, insert, update, delete on public.career_profiles to authenticated;

drop policy if exists "Students can read their own career profile"
  on public.career_profiles;
create policy "Students can read their own career profile"
  on public.career_profiles for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Students can create their own career profile"
  on public.career_profiles;
create policy "Students can create their own career profile"
  on public.career_profiles for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Students can update their own career profile"
  on public.career_profiles;
create policy "Students can update their own career profile"
  on public.career_profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Students can delete their own career profile"
  on public.career_profiles;
create policy "Students can delete their own career profile"
  on public.career_profiles for delete to authenticated
  using (auth.uid() = user_id);

create or replace function public.set_career_profiles_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists career_profiles_updated_at on public.career_profiles;
create trigger career_profiles_updated_at
  before update on public.career_profiles
  for each row execute function public.set_career_profiles_updated_at();
