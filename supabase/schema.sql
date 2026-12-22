-- =====================================================================
-- goBlog (Danny's Palace) — Supabase PostgreSQL Schema + RLS Policies
-- Follows Supabase Postgres security & performance best practices.
-- =====================================================================

-- Non-exposed schema for privileged helper functions
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- =====================================================================
-- 1. ADMIN USERS ALLOWLIST
--    Even if public signups are enabled, only users explicitly listed
--    here can write content or read calling card messages.
-- =====================================================================
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

drop policy if exists "Users can check own admin status" on public.admin_users;
create policy "Users can check own admin status"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Trigger helper for updated_at (immutable search_path)
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function private.set_updated_at() from public, anon, authenticated;

-- =====================================================================
-- 2. POSTS (MISSION LOGS / BLOG)
-- =====================================================================
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  content text not null default '',
  author text not null default 'Danny Christian',
  category text not null default 'Random Talks',
  tags text[] not null default '{}',
  cover_image text,
  pub_date date not null default current_date,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_pub_date on public.posts (pub_date desc);
create index if not exists idx_posts_category on public.posts (category);
create index if not exists idx_posts_published on public.posts (is_published);

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function private.set_updated_at();

alter table public.posts enable row level security;

drop policy if exists "Public can read published posts" on public.posts;
drop policy if exists "Anon can read published posts" on public.posts;
drop policy if exists "Authenticated can read published or admin posts" on public.posts;

create policy "Anon can read published posts"
  on public.posts
  for select
  to anon
  using (is_published = true);

create policy "Authenticated can read published or admin posts"
  on public.posts
  for select
  to authenticated
  using (is_published = true or (select private.is_admin()));

drop policy if exists "Admins can insert posts" on public.posts;
create policy "Admins can insert posts"
  on public.posts
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update posts" on public.posts;
create policy "Admins can update posts"
  on public.posts
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete posts" on public.posts;
create policy "Admins can delete posts"
  on public.posts
  for delete
  to authenticated
  using ((select private.is_admin()));

-- =====================================================================
-- 3. GALLERIES (EVIDENCE ROOM FOLDERS)
-- =====================================================================
create table if not exists public.galleries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  cover_image text not null default '',
  stamp text not null default 'CONFIDENTIAL',
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_galleries_sort_order on public.galleries (sort_order asc);

drop trigger if exists trg_galleries_updated_at on public.galleries;
create trigger trg_galleries_updated_at
  before update on public.galleries
  for each row execute function private.set_updated_at();

alter table public.galleries enable row level security;

drop policy if exists "Public can read galleries" on public.galleries;
create policy "Public can read galleries"
  on public.galleries
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert galleries" on public.galleries;
create policy "Admins can insert galleries"
  on public.galleries
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update galleries" on public.galleries;
create policy "Admins can update galleries"
  on public.galleries
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete galleries" on public.galleries;
create policy "Admins can delete galleries"
  on public.galleries
  for delete
  to authenticated
  using ((select private.is_admin()));

-- =====================================================================
-- 4. GALLERY ITEMS (POLAROID CARDS)
-- =====================================================================
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  image_url text not null,
  alt text not null default '',
  caption text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_items_gallery_id on public.gallery_items (gallery_id, sort_order asc);

alter table public.gallery_items enable row level security;

drop policy if exists "Public can read gallery_items" on public.gallery_items;
create policy "Public can read gallery_items"
  on public.gallery_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert gallery_items" on public.gallery_items;
create policy "Admins can insert gallery_items"
  on public.gallery_items
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update gallery_items" on public.gallery_items;
create policy "Admins can update gallery_items"
  on public.gallery_items
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete gallery_items" on public.gallery_items;
create policy "Admins can delete gallery_items"
  on public.gallery_items
  for delete
  to authenticated
  using ((select private.is_admin()));

-- =====================================================================
-- 5. MEMORIES (HOME PAGE SLIDESHOW PHOTOS)
-- =====================================================================
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.memories enable row level security;

drop policy if exists "Public can read memories" on public.memories;
create policy "Public can read memories"
  on public.memories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert memories" on public.memories;
create policy "Admins can insert memories"
  on public.memories
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update memories" on public.memories;
create policy "Admins can update memories"
  on public.memories
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete memories" on public.memories;
create policy "Admins can delete memories"
  on public.memories
  for delete
  to authenticated
  using ((select private.is_admin()));

-- =====================================================================
-- 6. ABOUT PROFILE (SINGLE ROW, ID = 1)
-- =====================================================================
create table if not exists public.about_profile (
  id integer primary key check (id = 1),
  codename text not null default 'Cehaa',
  real_name text not null default 'Danny Christian Hermawan',
  arcana text not null default 'The Fool',
  level text not null default '21 (Student)',
  location text not null default 'Ngawi, Indonesia',
  hero_image text not null default 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914655/goblog/image/self1.webp',
  abilities jsonb not null default '[]'::jsonb,
  backstory text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_about_profile_updated_at on public.about_profile;
create trigger trg_about_profile_updated_at
  before update on public.about_profile
  for each row execute function private.set_updated_at();

alter table public.about_profile enable row level security;

drop policy if exists "Public can read about_profile" on public.about_profile;
create policy "Public can read about_profile"
  on public.about_profile
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert about_profile" on public.about_profile;
create policy "Admins can insert about_profile"
  on public.about_profile
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update about_profile" on public.about_profile;
create policy "Admins can update about_profile"
  on public.about_profile
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete about_profile" on public.about_profile;
create policy "Admins can delete about_profile"
  on public.about_profile
  for delete
  to authenticated
  using ((select private.is_admin()));

-- =====================================================================
-- 7. CONTACT MESSAGES (CALLING CARD INBOX)
-- =====================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  codename text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send a calling card" on public.contact_messages;
create policy "Anyone can send a calling card"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (
    char_length(codename) between 1 and 120
    and char_length(subject) between 1 and 200
    and char_length(message) between 1 and 5000
  );

drop policy if exists "Admins can read calling cards" on public.contact_messages;
create policy "Admins can read calling cards"
  on public.contact_messages
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can update calling cards" on public.contact_messages;
create policy "Admins can update calling cards"
  on public.contact_messages
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete calling cards" on public.contact_messages;
create policy "Admins can delete calling cards"
  on public.contact_messages
  for delete
  to authenticated
  using ((select private.is_admin()));

-- =====================================================================
-- 8. PROJECTS (PORTFOLIO / VELVET ROOM OPERATIONS)
-- =====================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  description text not null default '',
  cover_image text not null default '',
  tech_stack text[] not null default '{}',
  repo_url text not null default '',
  live_url text not null default '',
  status text not null default 'COMPLETED' check (status in ('COMPLETED', 'IN PROGRESS', 'ARCHIVED')),
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_sort_order on public.projects (sort_order asc, created_at desc);
create index if not exists idx_projects_featured on public.projects (featured) where featured = true;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function private.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects"
  on public.projects
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects"
  on public.projects
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects"
  on public.projects
  for delete
  to authenticated
  using ((select private.is_admin()));

-- =====================================================================
-- Explicit Data API grants (paired with RLS above)
-- =====================================================================
grant select on public.posts, public.galleries, public.gallery_items, public.memories, public.about_profile, public.projects to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.admin_users to authenticated;
grant insert, update, delete on public.posts, public.galleries, public.gallery_items, public.memories, public.about_profile, public.projects to authenticated;
grant select, update, delete on public.contact_messages to authenticated;
