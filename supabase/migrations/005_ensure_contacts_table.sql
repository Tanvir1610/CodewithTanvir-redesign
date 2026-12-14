-- ════════════════════════════════════════════════════════════════════════
-- 005 — Make sure the contact form can save leads.
--
-- The contact form (POST /api/contact) inserts into public.contacts:
--   name, email, budget, message   (id, status and created_at come from defaults)
-- That table comes from the original setup, not from a migration in this repo,
-- and the live form returns 500 ("Could not send your message").
--
-- This migration makes the insert work whatever state the table is in, and
-- never deletes data:
--   1. creates the table if it is missing;
--   2. adds any missing column the form or the dashboard uses;
--   3. gives id / status / created_at defaults if they have none;
--   4. relaxes NOT NULL on extra columns the form doesn't fill (they would
--      otherwise reject every insert). Each change is reported with a notice.
-- Safe to run more than once.
--
-- Run it in Supabase → SQL Editor → New query → paste → Run.
-- ════════════════════════════════════════════════════════════════════════

create table if not exists contacts (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  budget      text,
  message     text not null,
  status      text not null default 'new', -- 'new' | 'read' | 'replied' | 'archived'
  replied_at  timestamptz,
  created_at  timestamptz not null default now()
);

-- Columns added to an existing table are nullable: adding NOT NULL would fail on old rows.
alter table contacts add column if not exists name       text;
alter table contacts add column if not exists email      text;
alter table contacts add column if not exists budget     text;
alter table contacts add column if not exists message    text;
alter table contacts add column if not exists status     text default 'new';
alter table contacts add column if not exists replied_at timestamptz;
alter table contacts add column if not exists created_at timestamptz default now();

do $$
declare
  col record;
begin
  -- Defaults the insert relies on.
  for col in
    select a.attname, format_type(a.atttypid, a.atttypmod) as type
    from pg_attribute a
    left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
    where a.attrelid = 'public.contacts'::regclass and a.attnum > 0 and not a.attisdropped
      and d.adbin is null and a.attidentity = '' and a.attgenerated = ''
      and a.attname in ('id', 'status', 'created_at')
  loop
    if col.attname = 'id' and col.type = 'uuid' then
      alter table contacts alter column id set default gen_random_uuid();
    elsif col.attname = 'id' and col.type = 'text' then
      alter table contacts alter column id set default gen_random_uuid()::text;
    elsif col.attname = 'status' and col.type in ('text', 'character varying') then
      alter table contacts alter column status set default 'new';
    elsif col.attname = 'created_at' and col.type like 'timestamp%' then
      alter table contacts alter column created_at set default now();
    else
      raise notice 'contacts.% (%) has no default and was left as is', col.attname, col.type;
      continue;
    end if;
    raise notice 'contacts.%: default added', col.attname;
  end loop;

  -- Any other required column without a default would make every form insert fail.
  for col in
    select a.attname
    from pg_attribute a
    left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
    where a.attrelid = 'public.contacts'::regclass and a.attnum > 0 and not a.attisdropped
      and a.attnotnull and d.adbin is null and a.attidentity = '' and a.attgenerated = ''
      and a.attname not in ('id', 'name', 'email', 'budget', 'message', 'status', 'created_at')
      and not exists (  -- leave primary-key columns alone
        select 1 from pg_index i where i.indrelid = a.attrelid and i.indisprimary and a.attnum = any(i.indkey)
      )
  loop
    execute format('alter table contacts alter column %I drop not null', col.attname);
    raise notice 'contacts.%: made optional (the contact form does not fill it)', col.attname;
  end loop;
end $$;

-- Only the server (service role, which bypasses RLS) reads and writes contacts.
alter table contacts enable row level security;

-- Tell Supabase's API (PostgREST) about any change right away.
notify pgrst, 'reload schema';
