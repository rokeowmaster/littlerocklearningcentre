create table public.students (
  id uuid primary key default gen_random_uuid(),
  guardian_id uuid not null references auth.users (id) on delete restrict,
  full_name text not null,
  class_level text not null check (
    class_level in ('playgroup', 'pp1', 'pp2', 'grade_1', 'grade_2', 'grade_3')
  ),
  admission_number text not null unique,
  created_at timestamptz not null default now()
);

alter table public.students
  add constraint students_id_guardian_unique unique (id, guardian_id);

create table public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  guardian_id uuid not null references auth.users (id) on delete restrict,
  student_id uuid not null references public.students (id) on delete restrict,
  charge_type text not null check (charge_type in ('tuition', 'admission')),
  period_label text not null,
  amount_kes integer not null check (amount_kes > 0),
  phone_number text not null check (phone_number ~ '^254[17][0-9]{8}$'),
  account_reference text not null unique,
  merchant_request_id text unique,
  checkout_request_id text unique,
  status text not null default 'pending' check (
    status in ('pending', 'paid', 'failed')
  ),
  result_description text,
  mpesa_receipt text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  constraint payment_requests_guardian_student_fk
    foreign key (student_id, guardian_id)
    references public.students (id, guardian_id)
);

create unique index payment_requests_one_open_charge
  on public.payment_requests (student_id, charge_type, period_label)
  where status in ('pending', 'paid');

create table public.fee_payments (
  id uuid primary key default gen_random_uuid(),
  payment_request_id uuid not null unique
    references public.payment_requests (id) on delete restrict,
  student_id uuid not null references public.students (id) on delete restrict,
  guardian_id uuid not null references auth.users (id) on delete restrict,
  charge_type text not null check (charge_type in ('tuition', 'admission')),
  period_label text not null,
  amount_kes integer not null check (amount_kes > 0),
  mpesa_receipt text not null unique,
  paid_at timestamptz not null,
  transaction_metadata jsonb not null default '{}'::jsonb,
  constraint fee_payments_guardian_student_fk
    foreign key (student_id, guardian_id)
    references public.students (id, guardian_id),
  constraint fee_payments_one_charge unique (student_id, charge_type, period_label)
);

create index students_guardian_id_idx on public.students (guardian_id);
create index payment_requests_guardian_id_idx
  on public.payment_requests (guardian_id, created_at desc);
create index fee_payments_guardian_id_idx
  on public.fee_payments (guardian_id, paid_at desc);
create index fee_payments_student_id_idx
  on public.fee_payments (student_id, paid_at desc);

alter table public.students enable row level security;
alter table public.payment_requests enable row level security;
alter table public.fee_payments enable row level security;

revoke all on public.students, public.payment_requests, public.fee_payments
  from anon, authenticated;
grant select on public.students, public.payment_requests, public.fee_payments
  to authenticated;
grant all on public.students, public.payment_requests, public.fee_payments
  to service_role;

create policy "Guardians can view their linked students"
  on public.students for select to authenticated
  using ((select auth.uid()) = guardian_id);

create policy "Guardians can view their payment requests"
  on public.payment_requests for select to authenticated
  using ((select auth.uid()) = guardian_id);

create policy "Guardians can view their fee receipts"
  on public.fee_payments for select to authenticated
  using ((select auth.uid()) = guardian_id);

create or replace function public.record_mpesa_payment(
  p_payment_request_id uuid,
  p_amount_kes integer,
  p_mpesa_receipt text,
  p_paid_at timestamptz,
  p_transaction_metadata jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  payment_request public.payment_requests%rowtype;
begin
  select *
    into payment_request
    from public.payment_requests
    where id = p_payment_request_id
    for update;

  if not found then
    raise exception 'Payment request not found';
  end if;

  if payment_request.status = 'paid' then
    return payment_request.mpesa_receipt = p_mpesa_receipt;
  end if;

  if payment_request.status <> 'pending'
     or payment_request.amount_kes <> p_amount_kes then
    raise exception 'Payment request status or amount does not match';
  end if;

  insert into public.fee_payments (
    payment_request_id,
    student_id,
    guardian_id,
    charge_type,
    period_label,
    amount_kes,
    mpesa_receipt,
    paid_at,
    transaction_metadata
  )
  values (
    payment_request.id,
    payment_request.student_id,
    payment_request.guardian_id,
    payment_request.charge_type,
    payment_request.period_label,
    p_amount_kes,
    p_mpesa_receipt,
    p_paid_at,
    p_transaction_metadata
  );

  update public.payment_requests
    set status = 'paid',
        mpesa_receipt = p_mpesa_receipt,
        paid_at = p_paid_at,
        result_description = 'Payment confirmed by Safaricom STK query',
        updated_at = now()
    where id = payment_request.id;

  return true;
end;
$$;

revoke all on function public.record_mpesa_payment(
  uuid, integer, text, timestamptz, jsonb
) from public, anon, authenticated;
grant execute on function public.record_mpesa_payment(
  uuid, integer, text, timestamptz, jsonb
) to service_role;
