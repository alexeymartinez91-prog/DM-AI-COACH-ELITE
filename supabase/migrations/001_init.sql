-- DARK MUSCLE AI COACH — esquema inicial Supabase/PostgreSQL
-- IMPORTANTE: esta migración está PREPARADA pero NO se ha ejecutado contra un
-- proyecto Supabase real. Ejecútala en el SQL Editor de tu proyecto Supabase.
-- Incluye: tablas del dominio, roles multiatleta, RLS por usuario/coach y
-- bucket privado de fotos.

create extension if not exists "pgcrypto";

-- ============ Usuarios y roles ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  role text not null default 'athlete' check (role in ('admin','coach','athlete','client')),
  created_at timestamptz not null default now()
);

create table if not exists public.athlete_profiles (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  coach_id uuid references public.profiles(id) on delete set null,
  name text not null,
  age int,
  height_cm numeric,
  reference_weight_kg numeric,
  reference_waist_cm numeric,
  goal text,
  division text,
  orientation text,
  experience text check (experience in ('principiante','intermedio','avanzado')),
  training_years numeric,
  availability_days int,
  work_schedule text,
  equipment text,
  preferences text,
  declared_limitations text,
  history text,
  phase text check (phase in ('volumen','recomposicion','mantenimiento','definicion','competicion')),
  data_pending_confirmation boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (athlete_id)
);

create table if not exists public.coach_athletes (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.profiles(id) on delete cascade,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'invited' check (status in ('invited','active','paused','ended')),
  created_at timestamptz not null default now(),
  unique (coach_id, athlete_id)
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.profiles(id) on delete cascade,
  email text not null,
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  status text not null default 'pending' check (status in ('pending','accepted','expired','revoked')),
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

-- ============ Dominio ============
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  weight_kg numeric, waist_cm numeric, chest_cm numeric, arm_cm numeric,
  thigh_cm numeric, calf_cm numeric, shoulders_cm numeric, neck_cm numeric,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.physique_assessments (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  strengths text, weaknesses text,
  priorities text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.physique_photos (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  pose text not null,
  storage_path text not null, -- ruta en el bucket privado 'physique-photos'
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.exercises (
  id text primary key,
  name text not null,
  primary_muscle text not null,
  secondary_muscles text[] not null default '{}',
  equipment text, technique text, biomechanics text,
  is_compound boolean not null default false
);

create table if not exists public.training_programs (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  coach_id uuid references public.profiles(id) on delete set null,
  name text not null,
  split text, days_per_week int,
  rationale text,
  volume_by_muscle jsonb not null default '{}',
  days jsonb not null default '[]',
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  title text, duration_min int, sensations text, notes text,
  completed boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null,
  exercise_name text not null,
  weight_kg numeric not null,
  reps int not null,
  rir numeric
);

create table if not exists public.period_blocks (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('macrociclo','mesociclo','microciclo')),
  name text not null,
  block_type text not null check (block_type in ('hipertrofia','especializacion','descarga','mantenimiento','definicion','pico')),
  start_date date not null, end_date date not null,
  goal text, notes text,
  check (end_date >= start_date)
);

create table if not exists public.nutrition_plans (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  coach_id uuid references public.profiles(id) on delete set null,
  phase text not null,
  activity_factor numeric not null,
  kcal int not null, protein_g int not null, carbs_g int not null, fat_g int not null,
  assumptions text,
  updated_at timestamptz not null default now()
);

create table if not exists public.foods (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid references public.profiles(id) on delete cascade, -- null = alimento base compartido
  name text not null,
  kcal_100 numeric not null, protein_100 numeric not null, carbs_100 numeric not null, fat_100 numeric not null,
  custom boolean not null default false
);

create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  food_id uuid references public.foods(id) on delete set null,
  food_name text not null,
  grams numeric not null,
  meal text
);

create table if not exists public.recovery_logs (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  sleep_hours numeric, sleep_quality int, fatigue int, stress int,
  motivation int, muscle_pain int, discomfort text,
  perceived_recovery int, performance int, notes text
);

create table if not exists public.competition_plans (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  date date not null,
  division text, federation text, notes text,
  milestones jsonb not null default '[]',
  poses jsonb not null default '[]'
);

create table if not exists public.supplement_logs (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  supplement_id text not null,
  dose text, timing text, tolerance text,
  active boolean not null default true,
  started_at date not null default current_date
);

create table if not exists public.weekly_checkins (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  week_label text not null,
  summary text,
  progress jsonb not null default '[]',
  problems jsonb not null default '[]',
  missing_data jsonb not null default '[]',
  recommendations jsonb not null default '[]',
  proposed_changes jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  text text not null,
  kind text check (kind in ('hecho','estimacion','insuficiente','mixto')),
  created_at timestamptz not null default now()
);

create table if not exists public.ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  checkin_id uuid references public.weekly_checkins(id) on delete set null,
  text text not null,
  justification text,
  status text not null default 'pendiente' check (status in ('pendiente','aprobado','rechazado')),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);

-- ============ Índices ============
create index if not exists idx_measurements_athlete_date on public.body_measurements (athlete_id, date);
create index if not exists idx_sessions_athlete_date on public.workout_sessions (athlete_id, date);
create index if not exists idx_sets_session on public.workout_sets (session_id);
create index if not exists idx_food_logs_athlete_date on public.food_logs (athlete_id, date);
create index if not exists idx_recovery_athlete_date on public.recovery_logs (athlete_id, date);

-- ============ RLS: separación estricta por usuario/coach ============
-- Regla: el atleta accede a sus filas; un coach accede a las de sus atletas
-- activos en coach_athletes; el admin accede a todo.
create or replace function public.is_admin() returns boolean language sql stable as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.can_access_athlete(target uuid) returns boolean language sql stable as $$
  select target = auth.uid()
      or public.is_admin()
      or exists (select 1 from public.coach_athletes ca
                 where ca.coach_id = auth.uid() and ca.athlete_id = target and ca.status = 'active');
$$;

alter table public.profiles enable row level security;
alter table public.athlete_profiles enable row level security;
alter table public.coach_athletes enable row level security;
alter table public.invitations enable row level security;
alter table public.body_measurements enable row level security;
alter table public.physique_assessments enable row level security;
alter table public.physique_photos enable row level security;
alter table public.exercises enable row level security;
alter table public.training_programs enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_sets enable row level security;
alter table public.period_blocks enable row level security;
alter table public.nutrition_plans enable row level security;
alter table public.foods enable row level security;
alter table public.food_logs enable row level security;
alter table public.recovery_logs enable row level security;
alter table public.competition_plans enable row level security;
alter table public.supplement_logs enable row level security;
alter table public.weekly_checkins enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_recommendations enable row level security;
alter table public.activity_log enable row level security;

create policy "profiles: propio o admin" on public.profiles
  for all using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

create policy "coach_athletes: partes implicadas" on public.coach_athletes
  for all using (coach_id = auth.uid() or athlete_id = auth.uid() or public.is_admin())
  with check (coach_id = auth.uid() or public.is_admin());

create policy "invitations: coach propietario" on public.invitations
  for all using (coach_id = auth.uid() or public.is_admin()) with check (coach_id = auth.uid() or public.is_admin());

create policy "exercises: lectura autenticada" on public.exercises
  for select using (auth.uid() is not null);
create policy "exercises: escritura admin" on public.exercises
  for all using (public.is_admin()) with check (public.is_admin());

create policy "foods: base compartida + propios" on public.foods
  for all using (athlete_id is null or public.can_access_athlete(athlete_id))
  with check (athlete_id is null and public.is_admin() or public.can_access_athlete(athlete_id));

-- Políticas genéricas por athlete_id para el resto de tablas de dominio
do $$
declare t text;
begin
  foreach t in array array[
    'athlete_profiles','body_measurements','physique_assessments','physique_photos',
    'training_programs','workout_sessions','workout_sets','period_blocks',
    'nutrition_plans','food_logs','recovery_logs','competition_plans',
    'supplement_logs','weekly_checkins','ai_conversations','ai_recommendations','activity_log'
  ] loop
    execute format('create policy "%s: acceso atleta/coach" on public.%I for all using (public.can_access_athlete(athlete_id)) with check (public.can_access_athlete(athlete_id));', t, t);
  end loop;
end $$;

-- ============ Storage: bucket privado de fotos ============
insert into storage.buckets (id, name, public)
values ('physique-photos', 'physique-photos', false)
on conflict (id) do nothing;

-- Convención de ruta: {athlete_id}/{foto}.jpg — cada usuario solo accede a su carpeta
create policy "fotos: carpeta propia o coach" on storage.objects
  for all using (
    bucket_id = 'physique-photos'
    and public.can_access_athlete(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'physique-photos'
    and public.can_access_athlete(((storage.foldername(name))[1])::uuid)
  );
