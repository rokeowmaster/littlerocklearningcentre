create table public.admissions_applications (
  id uuid primary key default gen_random_uuid(),
  guardian_name text not null check (char_length(guardian_name) between 2 and 100),
  guardian_email text not null check (char_length(guardian_email) <= 254),
  guardian_phone text not null check (char_length(guardian_phone) between 7 and 24),
  student_name text not null check (char_length(student_name) between 2 and 100),
  requested_class text not null check (
    requested_class in ('playgroup', 'pp1', 'pp2', 'grade_1', 'grade_2', 'grade_3')
  ),
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'new' check (
    status in ('new', 'in_review', 'contacted', 'closed')
  ),
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index admissions_applications_status_created_at_idx
  on public.admissions_applications (status, created_at desc);

alter table public.admissions_applications enable row level security;
revoke all on public.admissions_applications from anon, authenticated;
grant all on public.admissions_applications to service_role;
