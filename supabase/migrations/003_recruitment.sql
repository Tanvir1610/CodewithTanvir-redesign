-- ═══════════════════════════════════════════════════════════════════
-- 003 · Recruitment: applications, configurable pipeline stages,
--       recruiter notes and status history.
-- Safe to run once on an existing database (only creates new objects).
-- All tables have RLS ENABLED with NO public policies: they are only
-- reachable through server routes using the service-role key.
-- ═══════════════════════════════════════════════════════════════════

-- gen_random_uuid() is built into Postgres 13+ (Supabase), no extension needed.

-- ── Pipeline stages (admins can add more later) ──────────────────────
create table if not exists recruitment_stages (
  key            text primary key check (key ~ '^[a-z][a-z0-9_]{1,39}$'),
  label          text not null,                -- shown to recruiters
  candidate_label text not null,               -- shown to the candidate once published
  sort_order     int  not null default 0,
  is_terminal    boolean not null default false,
  created_at     timestamptz not null default now()
);

insert into recruitment_stages (key, label, candidate_label, sort_order, is_terminal) values
  ('submitted',    'Submitted',    'Application Received', 10, false),
  ('under_review', 'Under Review', 'Under Review',         20, false),
  ('shortlisted',  'Shortlisted',  'Shortlisted',          30, false),
  ('interview',    'Interview',    'Interview Scheduled',  40, false),
  ('selected',     'Selected',     'Selected',             50, true),
  ('rejected',     'Rejected',     'Not Selected',         60, true)
on conflict (key) do nothing;

-- ── Applications ─────────────────────────────────────────────────────
create table if not exists job_applications (
  id                 uuid primary key default gen_random_uuid(),
  reference_id       text not null unique,          -- e.g. CWT-AT26-7KQ2-M9XD (random, not sequential)
  job_slug           text not null,
  form_response_id   text unique,                   -- Google Forms response id (idempotency)

  full_name          text not null,
  email              text not null,
  phone              text,
  city_state         text,
  linkedin_url       text,
  resume_url         text,
  github_url         text,
  portfolio_url      text,
  answers            jsonb not null default '{}'::jsonb,   -- every form answer, keyed

  -- Internal recruiter status (never shown to the candidate directly)
  status             text not null default 'submitted' references recruitment_stages(key) on update cascade,
  -- What the candidate sees. Only changes when an admin explicitly publishes it.
  candidate_status   text not null default 'submitted' references recruitment_stages(key) on update cascade,
  candidate_status_published_at timestamptz,

  status_token_hash  text not null,                 -- sha256 of the private status-link token
  source             text not null default 'google_form',
  submitted_at       timestamptz not null default now(),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists idx_job_applications_job_slug on job_applications(job_slug);
create index if not exists idx_job_applications_status   on job_applications(status);
create index if not exists idx_job_applications_email    on job_applications(lower(email));
create index if not exists idx_job_applications_submitted on job_applications(submitted_at desc);

-- ── Private recruiter notes ──────────────────────────────────────────
create table if not exists application_notes (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references job_applications(id) on delete cascade,
  author_email   text not null,
  note           text not null check (char_length(note) between 1 and 5000),
  created_at     timestamptz not null default now()
);
create index if not exists idx_application_notes_app on application_notes(application_id, created_at desc);

-- ── Status history / audit trail ─────────────────────────────────────
create table if not exists application_status_history (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references job_applications(id) on delete cascade,
  field          text not null default 'status' check (field in ('status', 'candidate_status')),
  from_status    text,
  to_status      text not null,
  changed_by     text not null,     -- admin email or 'system'
  created_at     timestamptz not null default now()
);
create index if not exists idx_application_history_app on application_status_history(application_id, created_at desc);

-- ── updated_at trigger ───────────────────────────────────────────────
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_job_applications_updated on job_applications;
create trigger trg_job_applications_updated before update on job_applications
  for each row execute function set_updated_at();

-- ── Lock everything down: no anon / authenticated access at all ──────
alter table recruitment_stages          enable row level security;
alter table job_applications            enable row level security;
alter table application_notes           enable row level security;
alter table application_status_history  enable row level security;

revoke all on recruitment_stages, job_applications, application_notes, application_status_history from anon, authenticated;
