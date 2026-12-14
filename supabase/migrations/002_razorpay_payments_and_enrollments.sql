-- ⚠️  DO NOT RUN THIS FILE. Superseded by 004_ensure_course_tables.sql.
-- It was never applied in production and cannot be run there as-is:
--   • razorpay_payments.invoice_id is uuid, but production payments.id is text, so the
--     foreign key fails ("incompatible types: uuid and text");
--   • its policies have no "drop policy if exists", so a second run fails with
--     "policy ... already exists".
-- 004 creates the same tables and policies, idempotently. Kept for history only.

-- ════════════════════════════════════════════
-- Razorpay payment log (raw transaction record)
-- ════════════════════════════════════════════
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
  invoice_id           uuid references payments(id) on delete set null,
  status               text not null default 'paid',
  paid_at              timestamptz not null default now(),
  created_at           timestamptz not null default now()
);

create index if not exists idx_razorpay_payments_clerk_id on razorpay_payments(clerk_id);
create index if not exists idx_razorpay_payments_email on razorpay_payments(email);

alter table razorpay_payments enable row level security;

-- Service role (server) can do everything; users can read their own
create policy "Users can view their own razorpay payments"
  on razorpay_payments for select
  using (clerk_id = auth.jwt() ->> 'sub');

create policy "Service role full access razorpay_payments"
  on razorpay_payments for all
  using (auth.role() = 'service_role');


-- ════════════════════════════════════════════
-- Course enrollments (access control)
-- ════════════════════════════════════════════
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

create policy "Users can view their own enrollments"
  on course_enrollments for select
  using (clerk_id = auth.jwt() ->> 'sub');

create policy "Service role full access course_enrollments"
  on course_enrollments for all
  using (auth.role() = 'service_role');
