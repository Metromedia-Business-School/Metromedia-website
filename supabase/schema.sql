-- Metromedia Business School — Supabase Schema & Seed

-- 1. News Articles
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  summary text not null,
  content text not null default '',
  image_url text,
  thumbnail_url text,
  inside_images text[] default '{}',
  status text not null default 'published',
  published_at timestamptz not null default now()
);

-- 2. Leadership, Advisory Board, and Faculty
create table if not exists public.school_people (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('leadership', 'advisory', 'faculty')),
  name text not null,
  role text not null default '',
  bio text not null default '',
  image_url text,
  sort_order int not null default 0
);

-- 3. Programmes
create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  duration text not null default '',
  delivery text not null default '',
  certification text not null default '',
  ideal_for text not null default '',
  sort_order int not null default 0
);

-- 4. Announcement Banner & Apply Now URL
create table if not exists public.site_banner (
  id text primary key default 'main',
  enabled boolean not null default true,
  text text not null default 'Admissions For January 2026 Cohort Is Ongoing. Apply Now!',
  apply_url text not null default 'https://mmbs.com.ng/contact'
);

-- 5. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  email text not null,
  phone text,
  subject text not null default '',
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.news_articles enable row level security;
alter table public.school_people enable row level security;
alter table public.programmes enable row level security;
alter table public.site_banner enable row level security;
alter table public.contact_messages enable row level security;

-- Public read policies
create policy "Public read news" on public.news_articles for select using (true);
create policy "Public read people" on public.school_people for select using (true);
create policy "Public read programmes" on public.programmes for select using (true);
create policy "Public read banner" on public.site_banner for select using (true);
create policy "Public insert contact" on public.contact_messages for insert with check (true);

-- Authenticated admin write policies
create policy "Admin write news" on public.news_articles for all to authenticated using (true) with check (true);
create policy "Admin write people" on public.school_people for all to authenticated using (true) with check (true);
create policy "Admin write programmes" on public.programmes for all to authenticated using (true) with check (true);
create policy "Admin write banner" on public.site_banner for all to authenticated using (true) with check (true);
create policy "Admin manage messages" on public.contact_messages for all to authenticated using (true) with check (true);

-- Seed default banner
insert into public.site_banner (id, enabled, text, apply_url)
values ('main', true, 'Admissions For January 2026 Cohort Is Ongoing. Apply Now!', 'https://mmbs.com.ng/contact')
on conflict (id) do nothing;
