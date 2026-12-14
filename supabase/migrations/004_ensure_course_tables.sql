-- ════════════════════════════════════════════════════════════════════════
-- 004 — Make sure the course payment tables exist.
--
-- Migration 002 (razorpay_payments + course_enrollments) was never applied in
-- production: the course pages log
--   "Could not find the table 'public.course_enrollments' in the schema cache"
-- and /api/razorpay/verify cannot record a paid course or grant access.
--
-- This migration creates the same tables as 002, but it is safe to run in any state:
--   • every statement is idempotent (run it twice, nothing breaks);
--   • it works whether or not 002 ran partially;
--   • the link from razorpay_payments.invoice_id to payments(id) is added only if
--     the payments table exists (it comes from the original setup, not this repo).
--
-- Run it in Supabase → SQL Editor → New query → paste → Run.
-- ════════════════════════════════════════════════════════════════════════

-- ── Razorpay payment log (raw transaction record) ───────────────────────
create table if not exists razorpay_payments (
  id                   uuid primary key default gen_random_uuid(),
  razorpay_order_id    text not null,
  razorpay_payment_id  text not null unique,
  amount_inr           numeric not null,
  type                 text not null default 'general', -- 'course' | 'invoice' | 'project' | 'general'
  clerk_id             text,
  email                text,
  name                 text,
  description          text,
  course_code          text,
  invoice_id           uuid,
  status               text not null default 'paid',
  paid_at              timestamptz not null default now(),
  created_at           timestamptz not null default now()
);

do $$
begin
  if to_regclass('public.payments') is not null
     and not exists (select 1 from pg_constraint where conname = 'razorpay_payments_invoice_id_fkey') then
    alter table razorpay_payments
      add constraint razorpay_payments_invoice_id_fkey
      foreign key (invoice_id) references payments(id) on delete set null;
  end if;
end $$;

create index if not exists idx_razorpay_payments_clerk_id on razorpay_payments(clerk_id);
create index if not exists idx_razorpay_payments_email on razorpay_payments(email);

alter table razorpay_payments enable row level security;

drop policy if exists "Users can view their own razorpay payments" on razorpay_payments;
create policy "Users can view their own razorpay payments"
  on razorpay_payments for select
  using (clerk_id = auth.jwt() ->> 'sub');

drop policy if exists "Service role full access razorpay_payments" on razorpay_payments;
create policy "Service role full access razorpay_payments"
  on razorpay_payments for all
  using (auth.role() = 'service_role');

-- ── Course enrollments (access control) ─────────────────────────────────
create table if not exists course_enrollments (
  id            uuid primary key default gen_random_uuid(),
  clerk_id      text not null,
  course_slug   text not null default 'sales-bizdev-junior',
  email         text,
  name          text,
  amount_paid   numeric not null,
  payment_id    text not null,
  status        text not null default 'active', -- 'active' | 'revoked'
  enrolled_at   timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  unique (clerk_id, course_slug)
);

create index if not exists idx_course_enrollments_clerk_id on course_enrollments(clerk_id);

alter table course_enrollments enable row level security;

drop policy if exists "Users can view their own enrollments" on course_enrollments;
create policy "Users can view their own enrollments"
  on course_enrollments for select
  using (clerk_id = auth.jwt() ->> 'sub');

drop policy if exists "Service role full access course_enrollments" on course_enrollments;
create policy "Service role full access course_enrollments"
  on course_enrollments for all
  using (auth.role() = 'service_role');

-- Tell Supabase's API (PostgREST) about the new tables right away.
notify pgrst, 'reload schema';create table if not exists razorpay_payments (
  id                   uuid primary key default gen_random_uuid(),
  razorpay_order_id    text not null,
  razorpay_payment_id  text not null unique,
  amount_inr           numeric not null,
  type                 text not null default 'general',
  clerk_id             text,
  email                text,
  name                 text,
  description          text,
  course_code          text,
  invoice_id           uuid,
  status               text not null default 'paid',
  paid_at              timestamptz not null default now(),
  created_at           timestamptz not null default now()
);

do $$
declare
  ref_type text;
  col_type text;
begin
  if to_regclass('public.payments') is null then
    raise notice 'payments table not found; razorpay_payments.invoice_id left unlinked';
    return;
  end if;
  if exists (select 1 from pg_constraint where conname =
'razorpay_payments_invoice_id_fkey') then
    return;
  end if;

  select format_type(a.atttypid, a.atttypmod) into ref_type
  from pg_attribute a
  where a.attrelid = 'public.payments'::regclass and a.attname = 'id' and not
a.attisdropped;

  if ref_type is null or not exists (
    select 1 from pg_index i
    join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
    where i.indrelid = 'public.payments'::regclass and i.indisunique and i.indnatts = 1 and a.attname = 'id'
  ) then
    raise notice 'payments.id is missing or not unique; razorpay_payments.invoice_id left 
unlinked';
    return;                                                                               
  end if;
                                                                                          
  select format_type(a.atttypid, a.atttypmod) into col_type
  from pg_attribute a                                                                     
  where a.attrelid = 'public.razorpay_payments'::regclass and a.attname = 'invoice_id' and
not a.attisdropped;                                                                       

  if col_type is distinct from ref_type then                                              
    if exists (select 1 from razorpay_payments where invoice_id is not null) then
      raise notice 'razorpay_payments.invoice_id (%) already holds data and differs from  
payments.id (%); left unlinked', col_type, ref_type;
      return;                                                                             
    end if;
    execute format('alter table razorpay_payments alter column invoice_id type %s using   null', ref_type);
  end if;

  alter table razorpay_payments
    add constraint razorpay_payments_invoice_id_fkey
    foreign key (invoice_id) references payments(id) on delete set null;
end $$;

create index if not exists idx_razorpay_payments_clerk_id on razorpay_payments(clerk_id);
create index if not exists idx_razorpay_payments_email on razorpay_payments(email);

alter table razorpay_payments enable row level security;

drop policy if exists "Users can view their own razorpay payments" on razorpay_payments;
create policy "Users can view their own razorpay payments"
  on razorpay_payments for select
  using (clerk_id = auth.jwt() ->> 'sub');

drop policy if exists "Service role full access razorpay_payments" on razorpay_payments;
create policy "Service role full access razorpay_payments"
  on razorpay_payments for all
  using (auth.role() = 'service_role');

create table if not exists course_enrollments (
  id            uuid primary key default gen_random_uuid(),
  clerk_id      text not null,
  course_slug   text not null default 'sales-bizdev-junior',
  email         text,
  name          text,
  amount_paid   numeric not null,
  payment_id    text not null,
  status        text not null default 'active',
  enrolled_at   timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  unique (clerk_id, course_slug)
);

create index if not exists idx_course_enrollments_clerk_id on course_enrollments(clerk_id);

alter table course_enrollments enable row level security;

drop policy if exists "Users can view their own enrollments" on course_enrollments;
create policy "Users can view their own enrollments"
  on course_enrollments for select
  using (clerk_id = auth.jwt() ->> 'sub');

drop policy if exists "Service role full access course_enrollments" on course_enrollments;
create policy "Service role full access course_enrollments"
  on course_enrollments for all
  using (auth.role() = 'service_role');

notify pgrst, 'reload schema';
