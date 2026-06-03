create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  dob date,
  parent_name text not null,
  parent_user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.pla_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  question text not null,
  question_type text not null check (
    question_type in ('multiple_choice', 'swipe', 'emoji_scale', 'optional_text', 'voice_note')
  ),
  options jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.parent_responses (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  question_id uuid not null references public.pla_questions(id) on delete restrict,
  response text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.uploaded_evidence (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  type text not null,
  file_url text not null,
  notes text,
  uploaded_at timestamptz not null default now()
);

create table if not exists public.ai_insights (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  summary text not null,
  month text not null,
  created_at timestamptz not null default now()
);

alter table public.students enable row level security;
alter table public.parent_responses enable row level security;
alter table public.uploaded_evidence enable row level security;
alter table public.ai_insights enable row level security;
alter table public.pla_questions enable row level security;

create policy "PLA questions are readable by everyone"
  on public.pla_questions for select
  using (true);

create policy "Authenticated users can read PLA questions"
  on public.pla_questions for select
  to authenticated
  using (true);

create policy "Parents can manage their students"
  on public.students for all
  to authenticated
  using (parent_user_id = auth.uid())
  with check (parent_user_id = auth.uid());

create policy "Parents can manage responses for their students"
  on public.parent_responses for all
  to authenticated
  using (
    exists (
      select 1 from public.students
      where students.id = parent_responses.student_id
      and students.parent_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students
      where students.id = parent_responses.student_id
      and students.parent_user_id = auth.uid()
    )
  );

create policy "Parents can manage evidence for their students"
  on public.uploaded_evidence for all
  to authenticated
  using (
    exists (
      select 1 from public.students
      where students.id = uploaded_evidence.student_id
      and students.parent_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students
      where students.id = uploaded_evidence.student_id
      and students.parent_user_id = auth.uid()
    )
  );

create policy "Parents can manage insights for their students"
  on public.ai_insights for all
  to authenticated
  using (
    exists (
      select 1 from public.students
      where students.id = ai_insights.student_id
      and students.parent_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students
      where students.id = ai_insights.student_id
      and students.parent_user_id = auth.uid()
    )
  );

insert into public.pla_questions (id, category, question, question_type, options)
values
  ('11111111-1111-4111-8111-111111111111', 'curiosity', 'What fascinated Ishvi the most this week?', 'multiple_choice', '["Animals", "Stories", "Nature", "Space", "Music", "Art"]'::jsonb),
  ('22222222-2222-4222-8222-222222222222', 'focus', 'Where did Ishvi show longest focus?', 'multiple_choice', '["Reading", "Building", "Drawing", "Outdoor play", "Pretend play", "Numbers"]'::jsonb),
  ('33333333-3333-4333-8333-333333333333', 'confidence', 'How confident did Ishvi seem during new activities this week?', 'emoji_scale', '["😟", "🙂", "😊", "🤩"]'::jsonb),
  ('44444444-4444-4444-8444-444444444444', 'initiative', 'What activity did she voluntarily return to repeatedly?', 'optional_text', '[]'::jsonb),
  ('55555555-5555-4555-8555-555555555555', 'emotion', 'Did this week feel more calm or more stretched?', 'swipe', '["Calm and settled", "Stretched but growing"]'::jsonb),
  ('66666666-6666-4666-8666-666666666666', 'surprise', 'Anything surprising this week?', 'voice_note', '[]'::jsonb)
on conflict (id) do update set
  category = excluded.category,
  question = excluded.question,
  question_type = excluded.question_type,
  options = excluded.options;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'evidence',
  'evidence',
  true,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'audio/webm',
    'audio/mpeg',
    'application/pdf'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Parents can upload evidence files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'evidence');

create policy "Parents can read evidence files"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'evidence');

create policy "Parents can update evidence files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'evidence')
  with check (bucket_id = 'evidence');

create policy "Parents can delete evidence files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'evidence');
