-- PAMELA TASK CONTROL — Supabase Postgres Schema, Storage & Realtime
-- Run this in Supabase SQL Editor or via psql against Postgres.

create table if not exists public.tasks (
  id text primary key,
  name text not null,
  pics jsonb not null default '[]'::jsonb,
  source text not null default 'Lainnya',
  category text not null default '',
  priority text not null default 'Med',
  entered_date text not null default '',
  deadline text not null default '',
  status text not null default 'Belum Mulai',
  completed_date text not null default '',
  links jsonb not null default '[]'::jsonb,
  attachment_ids jsonb not null default '[]'::jsonb,
  notes text not null default '',
  apk_quality_note text not null default '',
  history jsonb not null default '[]'::jsonb,
  created_by text not null default '',
  updated_by text not null default '',
  updated_at text not null default '',
  server_updated_at timestamptz not null default now(),
  sort_order integer generated always as (
    case
      when id ~ '^SDM-[0-9]+$' then substring(id from '^SDM-([0-9]+)$')::integer
      else 999999
    end
  ) stored
);

create index if not exists idx_tasks_sort_order on public.tasks (sort_order desc, id desc);
create index if not exists idx_tasks_deadline on public.tasks (deadline);

create table if not exists public.task_attachments (
  id text primary key,
  task_id text not null references public.tasks(id) on delete cascade,
  name text not null,
  mime text not null default 'application/octet-stream',
  size bigint not null default 0,
  storage_path text not null,
  uploaded_by text not null default '',
  uploaded_at text not null default ''
);

create index if not exists idx_task_attachments_task_id on public.task_attachments (task_id);

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Atomic next SDM-NNN ID generator to prevent multi-user ID collisions
create or replace function public.create_task_next_id(p_task jsonb)
returns public.tasks
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_max integer;
  v_next_id text;
  v_inserted public.tasks;
begin
  perform pg_advisory_xact_lock(72635201);

  select coalesce(max(substring(id from '^SDM-([0-9]+)$')::integer), 0)
    into v_max
    from public.tasks
   where id ~ '^SDM-[0-9]+$';

  v_next_id := 'SDM-' || lpad((v_max + 1)::text, 3, '0');

  insert into public.tasks (
    id,
    name,
    pics,
    source,
    category,
    priority,
    entered_date,
    deadline,
    status,
    completed_date,
    links,
    attachment_ids,
    notes,
    apk_quality_note,
    history,
    created_by,
    updated_by,
    updated_at,
    server_updated_at
  )
  values (
    v_next_id,
    coalesce(p_task->>'name', ''),
    coalesce(p_task->'pics', '[]'::jsonb),
    coalesce(p_task->>'source', 'Lainnya'),
    coalesce(p_task->>'category', ''),
    coalesce(p_task->>'priority', 'Med'),
    coalesce(p_task->>'entered_date', ''),
    coalesce(p_task->>'deadline', ''),
    coalesce(p_task->>'status', 'Belum Mulai'),
    coalesce(p_task->>'completed_date', ''),
    coalesce(p_task->'links', '[]'::jsonb),
    coalesce(p_task->'attachment_ids', '[]'::jsonb),
    coalesce(p_task->>'notes', ''),
    coalesce(p_task->>'apk_quality_note', ''),
    coalesce(p_task->'history', '[]'::jsonb),
    coalesce(p_task->>'created_by', ''),
    coalesce(p_task->>'updated_by', ''),
    coalesce(p_task->>'updated_at', ''),
    now()
  )
  returning * into v_inserted;

  return v_inserted;
end;
$$;

-- Atomic bulk replace for Excel replace-mode, JSON restore, and Reset to Seed
create or replace function public.replace_all_tasks(p_tasks jsonb)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_count integer;
begin
  perform pg_advisory_xact_lock(72635201);

  delete from public.tasks where true;

  insert into public.tasks (
    id,
    name,
    pics,
    source,
    category,
    priority,
    entered_date,
    deadline,
    status,
    completed_date,
    links,
    attachment_ids,
    notes,
    apk_quality_note,
    history,
    created_by,
    updated_by,
    updated_at,
    server_updated_at
  )
  select
    item->>'id',
    coalesce(item->>'name', ''),
    coalesce(item->'pics', '[]'::jsonb),
    coalesce(item->>'source', 'Lainnya'),
    coalesce(item->>'category', ''),
    coalesce(item->>'priority', 'Med'),
    coalesce(item->>'entered_date', ''),
    coalesce(item->>'deadline', ''),
    coalesce(item->>'status', 'Belum Mulai'),
    coalesce(item->>'completed_date', ''),
    coalesce(item->'links', '[]'::jsonb),
    coalesce(item->'attachment_ids', '[]'::jsonb),
    coalesce(item->>'notes', ''),
    coalesce(item->>'apk_quality_note', ''),
    coalesce(item->'history', '[]'::jsonb),
    coalesce(item->>'created_by', ''),
    coalesce(item->>'updated_by', ''),
    coalesce(item->>'updated_at', ''),
    now()
  from jsonb_array_elements(coalesce(p_tasks, '[]'::jsonb)) as item;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- Row Level Security (Pilot shared workspace with PIN access gate in client)
alter table public.tasks enable row level security;
alter table public.task_attachments enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "tasks_shared_access" on public.tasks;
create policy "tasks_shared_access"
  on public.tasks
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "task_attachments_shared_access" on public.task_attachments;
create policy "task_attachments_shared_access"
  on public.task_attachments
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "app_settings_shared_access" on public.app_settings;
create policy "app_settings_shared_access"
  on public.app_settings
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.tasks to anon, authenticated;
grant select, insert, update, delete on public.task_attachments to anon, authenticated;
grant select, insert, update, delete on public.app_settings to anon, authenticated;
grant execute on function public.create_task_next_id(jsonb) to anon, authenticated;
grant execute on function public.replace_all_tasks(jsonb) to anon, authenticated;

-- Storage bucket for shared task attachments (10 MB max, allowed document/image MIME types)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pamela-attachments',
  'pamela-attachments',
  false,
  10485760,
  array[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "pamela_attachments_bucket_access" on storage.objects;
create policy "pamela_attachments_bucket_access"
  on storage.objects
  for all
  to anon, authenticated
  using (bucket_id = 'pamela-attachments')
  with check (bucket_id = 'pamela-attachments');

-- Realtime sync across all devices
alter table public.tasks replica identity full;
alter table public.task_attachments replica identity full;
alter table public.app_settings replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'task_attachments'
  ) then
    alter publication supabase_realtime add table public.task_attachments;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_settings'
  ) then
    alter publication supabase_realtime add table public.app_settings;
  end if;
end $$;
