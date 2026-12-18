-- ════════════════════════════════════════════════════════════════════════
-- 006 — Website templates store.
--
-- • template_purchases: who bought which template, with which licence.
--   /api/templates/verify writes it after Razorpay confirms the payment;
--   /api/templates/download reads it before giving a download link.
-- • A PRIVATE storage bucket "templates" for the zip files. Nothing in it is public:
--   buyers get a 10-minute signed link from the server.
--
-- Safe to run more than once. Run it in Supabase → SQL Editor → New query → paste → Run.
-- Then upload each zip in Storage → templates (e.g. gulmohar/gulmohar-v1.0.0.zip).
-- ════════════════════════════════════════════════════════════════════════

create table if not exists template_purchases (
  id             uuid primary key default gen_random_uuid(),
  clerk_id       text not null,
  template_slug  text not null,
  licence        text not null check (licence in ('standard', 'agency')),
  email          text,
  name           text,
  amount_paid    numeric not null,
  payment_id     text not null unique,
  status         text not null default 'active', -- 'active' | 'refunded'
  purchased_at   timestamptz not null default now(),
  created_at     timestamptz not null default now()
);

create index if not exists idx_template_purchases_buyer on template_purchases(clerk_id, template_slug);

alter table template_purchases enable row level security;

drop policy if exists "Users can view their own template purchases" on template_purchases;
create policy "Users can view their own template purchases"
  on template_purchases for select
  using (clerk_id = auth.jwt() ->> 'sub');

drop policy if exists "Service role full access template_purchases" on template_purchases;
create policy "Service role full access template_purchases"
  on template_purchases for all
  using (auth.role() = 'service_role');

-- Private bucket for template zips (max 50 MB a file).
insert into storage.buckets (id, name, public, file_size_limit)
values ('templates', 'templates', false, 52428800)
on conflict (id) do update set public = false;

notify pgrst, 'reload schema';
