do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'career_profiles_id_user_unique'
      and conrelid = 'public.career_profiles'::regclass
  ) then
    alter table public.career_profiles
      add constraint career_profiles_id_user_unique unique (id, user_id);
  end if;
end
$$;

create table if not exists public.career_recommendations (
  id uuid primary key default gen_random_uuid(),
  career_profile_id uuid not null references public.career_profiles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  career_slug text not null,
  rank smallint not null check (rank > 0),
  overall_score smallint check (overall_score between 0 and 100),
  score_coverage smallint not null check (score_coverage between 0 and 100),
  dimension_scores jsonb not null check (jsonb_typeof(dimension_scores) = 'object'),
  matched_interests text[] not null default '{}',
  matched_skills text[] not null default '{}',
  skills_to_develop text[] not null default '{}',
  explanation text not null,
  alternative_reason text,
  profile_updated_at timestamptz not null,
  scoring_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (career_profile_id, career_slug),
  constraint career_recommendations_profile_owner
    foreign key (career_profile_id, user_id)
    references public.career_profiles (id, user_id)
    on delete cascade
);

create table if not exists public.career_assessments (
  id uuid primary key default gen_random_uuid(),
  career_profile_id uuid not null references public.career_profiles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  career_slug text not null,
  overall_score smallint check (overall_score between 0 and 100),
  score_coverage smallint not null check (score_coverage between 0 and 100),
  dimension_scores jsonb not null check (jsonb_typeof(dimension_scores) = 'object'),
  assumptions text[] not null default '{}',
  profile_updated_at timestamptz not null,
  scoring_version text not null,
  assessed_at timestamptz not null default now(),
  unique (career_profile_id, career_slug),
  constraint career_assessments_profile_owner
    foreign key (career_profile_id, user_id)
    references public.career_profiles (id, user_id)
    on delete cascade
);

alter table public.career_recommendations enable row level security;
alter table public.career_assessments enable row level security;

grant select on public.career_recommendations to authenticated;
grant select on public.career_assessments to authenticated;

drop policy if exists "Students can read their career recommendations"
  on public.career_recommendations;
create policy "Students can read their career recommendations"
  on public.career_recommendations for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Students can read their career assessments"
  on public.career_assessments;
create policy "Students can read their career assessments"
  on public.career_assessments for select to authenticated
  using (auth.uid() = user_id);

create or replace function public.save_career_insights(
  p_profile_updated_at timestamptz,
  p_scoring_version text,
  p_recommendations jsonb,
  p_assessments jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required.';
  end if;
  if p_recommendations is null
     or p_assessments is null
     or jsonb_typeof(p_recommendations) <> 'array'
     or jsonb_typeof(p_assessments) <> 'array'
     or jsonb_array_length(p_recommendations) > 50
     or jsonb_array_length(p_assessments) > 50 then
    raise exception 'Career insight data is invalid.';
  end if;

  select cp.id into profile_id
  from public.career_profiles as cp
  where cp.user_id = auth.uid()
    and cp.onboarding_completed = true;

  if profile_id is null then
    raise exception 'Complete your career profile before saving career insights.';
  end if;

  delete from public.career_recommendations as cr
  where cr.career_profile_id = profile_id;
  delete from public.career_assessments as ca
  where ca.career_profile_id = profile_id;

  insert into public.career_recommendations (
    career_profile_id,
    user_id,
    career_slug,
    rank,
    overall_score,
    score_coverage,
    dimension_scores,
    matched_interests,
    matched_skills,
    skills_to_develop,
    explanation,
    alternative_reason,
    profile_updated_at,
    scoring_version
  )
  select
    profile_id,
    auth.uid(),
    row_data.career_slug,
    row_data.rank,
    row_data.overall_score,
    row_data.score_coverage,
    row_data.dimension_scores,
    coalesce(row_data.matched_interests, '{}'),
    coalesce(row_data.matched_skills, '{}'),
    coalesce(row_data.skills_to_develop, '{}'),
    row_data.explanation,
    row_data.alternative_reason,
    p_profile_updated_at,
    p_scoring_version
  from jsonb_to_recordset(p_recommendations) as row_data(
    career_slug text,
    rank smallint,
    overall_score smallint,
    score_coverage smallint,
    dimension_scores jsonb,
    matched_interests text[],
    matched_skills text[],
    skills_to_develop text[],
    explanation text,
    alternative_reason text
  );

  insert into public.career_assessments (
    career_profile_id,
    user_id,
    career_slug,
    overall_score,
    score_coverage,
    dimension_scores,
    assumptions,
    profile_updated_at,
    scoring_version
  )
  select
    profile_id,
    auth.uid(),
    row_data.career_slug,
    row_data.overall_score,
    row_data.score_coverage,
    row_data.dimension_scores,
    coalesce(row_data.assumptions, '{}'),
    p_profile_updated_at,
    p_scoring_version
  from jsonb_to_recordset(p_assessments) as row_data(
    career_slug text,
    overall_score smallint,
    score_coverage smallint,
    dimension_scores jsonb,
    assumptions text[]
  );
end;
$$;

revoke all on function public.save_career_insights(timestamptz, text, jsonb, jsonb) from public;
grant execute on function public.save_career_insights(timestamptz, text, jsonb, jsonb) to authenticated;

create table if not exists public.family_link_invites (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.family_links (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  family_user_id uuid not null references auth.users (id) on delete cascade,
  relationship text not null check (relationship in ('Parent', 'Guardian', 'Sibling', 'Other')),
  created_at timestamptz not null default now(),
  unique (student_id, family_user_id),
  unique (student_id, family_user_id, id)
);

create table if not exists public.family_decision_responses (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null,
  family_user_id uuid not null,
  preferred_career_direction text not null default '',
  education_budget text not null default '',
  preferred_study_location text not null default '',
  financial_constraints text not null default '',
  expectations text not null default '',
  employment_considerations text not null default '',
  additional_concerns text not null default '',
  updated_at timestamptz not null default now(),
  unique (student_id, family_user_id),
  foreign key (student_id, family_user_id)
    references public.family_links (student_id, family_user_id)
    on delete cascade
);

alter table public.family_link_invites enable row level security;
alter table public.family_links enable row level security;
alter table public.family_decision_responses enable row level security;

grant select, delete on public.family_link_invites to authenticated;
grant select, delete on public.family_links to authenticated;
grant select, insert, update, delete on public.family_decision_responses to authenticated;

drop policy if exists "Students can view their own family invitations"
  on public.family_link_invites;
create policy "Students can view their own family invitations"
  on public.family_link_invites for select to authenticated
  using (auth.uid() = student_id);

drop policy if exists "Students can cancel their own family invitations"
  on public.family_link_invites;
create policy "Students can cancel their own family invitations"
  on public.family_link_invites for delete to authenticated
  using (auth.uid() = student_id);

drop policy if exists "Linked accounts can view their own family connection"
  on public.family_links;
create policy "Linked accounts can view their own family connection"
  on public.family_links for select to authenticated
  using (auth.uid() = student_id or auth.uid() = family_user_id);

drop policy if exists "Students can revoke their family connections"
  on public.family_links;
create policy "Students can revoke their family connections"
  on public.family_links for delete to authenticated
  using (auth.uid() = student_id);

drop policy if exists "Linked accounts can view family decision responses"
  on public.family_decision_responses;
create policy "Linked accounts can view family decision responses"
  on public.family_decision_responses for select to authenticated
  using (auth.uid() = student_id or auth.uid() = family_user_id);

drop policy if exists "Family members can submit their own decision response"
  on public.family_decision_responses;
create policy "Family members can submit their own decision response"
  on public.family_decision_responses for insert to authenticated
  with check (
    auth.uid() = family_user_id
    and exists (
      select 1
      from public.family_links as fl
      where fl.student_id = family_decision_responses.student_id
        and fl.family_user_id = auth.uid()
    )
  );

drop policy if exists "Family members can update their own decision response"
  on public.family_decision_responses;
create policy "Family members can update their own decision response"
  on public.family_decision_responses for update to authenticated
  using (auth.uid() = family_user_id)
  with check (
    auth.uid() = family_user_id
    and exists (
      select 1
      from public.family_links as fl
      where fl.student_id = family_decision_responses.student_id
        and fl.family_user_id = auth.uid()
    )
  );

drop policy if exists "Family members can delete their own decision response"
  on public.family_decision_responses;
create policy "Family members can delete their own decision response"
  on public.family_decision_responses for delete to authenticated
  using (auth.uid() = family_user_id);

drop policy if exists "Authorized family can read shared career profiles"
  on public.career_profiles;
create policy "Authorized family can read shared career profiles"
  on public.career_profiles for select to authenticated
  using (
    exists (
      select 1
      from public.family_links as fl
      where fl.student_id = career_profiles.user_id
        and fl.family_user_id = auth.uid()
    )
  );

create or replace function public.create_family_link_invite(p_token_hash text)
returns table (invite_id uuid, invite_expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_invite_id uuid;
  new_expiration timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required.';
  end if;
  if p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invitation token is invalid.';
  end if;
  if not exists (
    select 1
    from public.career_profiles as cp
    where cp.user_id = auth.uid()
      and cp.onboarding_completed = true
  ) then
    raise exception 'Complete your career profile before inviting a family member.';
  end if;

  new_expiration := now() + interval '7 days';
  insert into public.family_link_invites (student_id, token_hash, expires_at)
  values (auth.uid(), p_token_hash, new_expiration)
  returning id into new_invite_id;

  return query select new_invite_id, new_expiration;
end;
$$;

create or replace function public.redeem_family_link_invite(
  p_token_hash text,
  p_relationship text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_student_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in with the family account that should receive this invitation.';
  end if;
  if p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invitation code is invalid or expired.';
  end if;
  if p_relationship not in ('Parent', 'Guardian', 'Sibling', 'Other') then
    raise exception 'Choose a valid family relationship.';
  end if;

  select invitation.student_id into target_student_id
  from public.family_link_invites as invitation
  where invitation.token_hash = p_token_hash
    and invitation.expires_at > now()
    and invitation.redeemed_at is null
  for update;

  if target_student_id is null then
    raise exception 'Invitation code is invalid, expired or already used.';
  end if;
  if target_student_id = auth.uid() then
    raise exception 'Use a separate family account to redeem this invitation.';
  end if;

  insert into public.family_links (student_id, family_user_id, relationship)
  values (target_student_id, auth.uid(), p_relationship)
  on conflict (student_id, family_user_id) do nothing;

  update public.family_link_invites
  set redeemed_at = now()
  where token_hash = p_token_hash;

  return target_student_id;
end;
$$;

revoke all on function public.create_family_link_invite(text) from public;
revoke all on function public.redeem_family_link_invite(text, text) from public;
grant execute on function public.create_family_link_invite(text) to authenticated;
grant execute on function public.redeem_family_link_invite(text, text) to authenticated;

create table if not exists public.career_counselling_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 8000),
  created_at timestamptz not null default now()
);

create index if not exists career_counselling_messages_user_created_idx
  on public.career_counselling_messages (user_id, created_at desc);

alter table public.career_counselling_messages enable row level security;
grant select on public.career_counselling_messages to authenticated;

drop policy if exists "Students can read their counselling history"
  on public.career_counselling_messages;
create policy "Students can read their counselling history"
  on public.career_counselling_messages for select to authenticated
  using (auth.uid() = user_id);

comment on table public.career_recommendations is
  'Profile-derived, explainable career recommendations; scores use the versioned client methodology and are not outcome guarantees.';
comment on table public.career_assessments is
  'Persisted Career Reality Score dimensions and assumptions for each profile and career.';
comment on table public.family_link_invites is
  'One-time family invitations; only a SHA-256 digest is stored and each invitation expires after seven days.';
comment on table public.family_decision_responses is
  'Family-authored decision perspective visible only to the linked family account and student.';
comment on table public.career_counselling_messages is
  'Private student counselling transcript; browser clients have read-only access.';
