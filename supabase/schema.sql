-- Run this in Supabase SQL Editor.
create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  style text not null default 'cinematic',
  status text not null default 'queued' check (status in ('queued','processing','completed','failed')),
  provider_request_id text,
  video_url text,
  created_at timestamptz not null default now()
);
alter table public.generations enable row level security;
create policy "Users can view their own generations"
  on public.generations for select to authenticated using (auth.uid() = user_id);
create policy "Users can create their own generations"
  on public.generations for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can update their own generations"
  on public.generations for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Create a private bucket named "references" in Storage.
-- Add Storage policies that restrict objects to the authenticated user's own folder.
