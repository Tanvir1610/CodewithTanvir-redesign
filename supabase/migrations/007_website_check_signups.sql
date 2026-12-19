-- ════════════════════════════════════════════════════════════════════════
-- 007 — Free website check sign-ups (/website-check).
--
-- One row per form submission, so the consent history is kept:
--   email_consent   true only when the person ticked the (unticked by default) email box
--   consent_text    the exact wording they agreed to
--   consented_at    when they agreed
--   source          which form they used ('website-check-page' or 'home-page')
--   unsubscribed_at set this yourself if someone asks you directly to stop emailing them;
--                   the admin CSV export for Hostinger Reach then leaves them out.
--
-- Only the server (service role, which bypasses RLS) reads and writes this table.
-- Safe to run more than once; never deletes data.
--
-- Run it in Supabase → SQL Editor → New query → paste → Run.
-- ════════════════════════════════════════════════════════════════════════

create table if not exists website_check_signups (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (char_length(name) between 1 and 120),
  business_name   text not null check (char_length(business_name) between 1 and 160),
  email           text not null check (char_length(email) between 3 and 200),
  whatsapp        text check (whatsapp is null or char_length(whatsapp) <= 20),
  website         text check (website is null or char_length(website) <= 300),
  business_type   text not null check (char_length(business_type) <= 60),
  email_consent   boolean not null default false,
  consent_text    text,
  consented_at    timestamptz,
  source          text not null default 'website-check-page' check (char_length(source) <= 40),
  status          text not null default 'new', -- 'new' | 'checked' | 'replied'
  unsubscribed_at timestamptz,
  created_at      timestamptz not null default now(),
  -- Consent is only recorded together with its wording and time.
  constraint website_check_consent_recorded check (
    (email_consent and consent_text is not null and consented_at is not null)
    or (not email_consent and consent_text is null and consented_at is null)
  )
);

create index if not exists website_check_signups_email_idx on website_check_signups (lower(email));
create index if not exists website_check_signups_created_idx on website_check_signups (created_at desc);

alter table website_check_signups enable row level security;
-- No policies on purpose: the browser (anon / authenticated keys) can't read or write it.
revoke all on website_check_signups from anon, authenticated;

-- Tell Supabase's API (PostgREST) about the new table right away.
notify pgrst, 'reload schema';
