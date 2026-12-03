create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  category text not null check (category in ('strategie', 'creation', 'community')),
  label text not null default '',
  image_url text not null default '',
  alt_text text not null default '',
  client_name text,
  year integer,
  tools text[] not null default '{}',
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_category_idx on public.projects(category);
create index if not exists projects_published_order_idx on public.projects(published, sort_order);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  resource_type text not null check (resource_type in ('document', 'lien', 'video', 'cours', 'tutoriel')),
  url text,
  file_path text,
  module text not null default '',
  topic text not null default '',
  skill text not null default '',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint resources_url_or_file_check check (url is not null or file_path is not null)
);

create index if not exists resources_taxonomy_idx on public.resources(module, topic, skill);
create index if not exists resources_published_order_idx on public.resources(published, sort_order);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  description text not null default '',
  credential_id text,
  verification_url text,
  obtained_at date,
  document_path text,
  selected boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists certifications_selected_order_idx on public.certifications(selected, sort_order);

create table if not exists public.site_settings (
  id boolean primary key default true check (id = true),
  maintenance_mode boolean not null default false,
  maintenance_message text not null default 'Le portfolio revient très bientôt.',
  availability_badge text not null default 'disponible' check (availability_badge in ('en_poste', 'en_stage', 'disponible', 'freelance')),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile (
  id boolean primary key default true check (id = true),
  full_name text not null default '',
  role text not null default '',
  hero_title text not null default '',
  hero_description text not null default '',
  about_title text not null default '',
  about_description text not null default '',
  portrait_url text,
  cv_url text,
  email text,
  whatsapp_url text,
  availability_badge text not null default 'disponible'
    check (availability_badge in ('en_poste', 'en_stage', 'disponible', 'freelance')),
  updated_at timestamptz not null default now()
);

insert into public.profile (id) values (true) on conflict (id) do nothing;

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists skills_public_order_idx
  on public.skills (published, sort_order);

insert into public.site_settings (id) values (true) on conflict (id) do nothing;

alter table public.admin_users enable row level security;

-- Un administrateur peut uniquement lire sa propre ligne. Les écritures
-- dans cette table restent réservées à l'éditeur SQL / au rôle service.
drop policy if exists "Admins can read own admin record" on public.admin_users;
create policy "Admins can read own admin record"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

alter table public.projects enable row level security;
alter table public.resources enable row level security;
alter table public.certifications enable row level security;
alter table public.site_settings enable row level security;
alter table public.profile enable row level security;
alter table public.skills enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  using (published = true);

drop policy if exists "Admins can manage projects" on public.projects;
create policy "Admins can manage projects"
  on public.projects for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read published resources" on public.resources;
create policy "Public can read published resources"
  on public.resources for select
  using (published = true);

drop policy if exists "Admins can manage resources" on public.resources;
create policy "Admins can manage resources"
  on public.resources for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read selected certifications" on public.certifications;
create policy "Public can read selected certifications"
  on public.certifications for select
  using (selected = true);

drop policy if exists "Admins can manage certifications" on public.certifications;
create policy "Admins can manage certifications"
  on public.certifications for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select using (true);

drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings"
  on public.site_settings for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read profile" on public.profile;
create policy "Public can read profile"
  on public.profile for select
  using (true);

drop policy if exists "Admins can manage profile" on public.profile;
create policy "Admins can manage profile"
  on public.profile for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read published skills" on public.skills;
create policy "Public can read published skills"
  on public.skills for select
  using (published = true);

drop policy if exists "Admins can manage skills" on public.skills;
create policy "Admins can manage skills"
  on public.skills for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

insert into storage.buckets (id, name, public)
values ('educational-resources', 'educational-resources', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read educational files" on storage.objects;
create policy "Public can read educational files"
  on storage.objects for select
  using (bucket_id = 'educational-resources');

drop policy if exists "Admins can upload educational files" on storage.objects;
create policy "Admins can upload educational files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'educational-resources' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can update educational files" on storage.objects;
create policy "Admins can update educational files"
  on storage.objects for update to authenticated
  using (bucket_id = 'educational-resources' and exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (bucket_id = 'educational-resources' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can delete educational files" on storage.objects;
create policy "Admins can delete educational files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'educational-resources' and exists (select 1 from public.admin_users where user_id = auth.uid()));

-- Après avoir créé le compte Supabase Auth, ajouter son UUID ici :
-- insert into public.admin_users (user_id) values ('VOTRE-UUID-AUTH');

insert into public.projects
  (slug, title, description, category, label, image_url, alt_text, client_name, year, tools, featured, sort_order)
values
  ('sauce-yeup-amna', 'Sauce Yeup Amna', 'Une affiche expressive pensée pour donner une présence visuelle chaleureuse à une marque locale.', 'creation', 'IDENTITÉ · CONTENU', 'album-digijef-01.png', 'Affiche créative Sauce Yeup Amna', 'DigiJef Agency', 2025, array['Canva', 'Direction artistique'], true, 1),
  ('digijef-agency', 'DigiJef Agency', 'Présentation de services et hiérarchisation des offres pour clarifier le positionnement d’une agence.', 'strategie', 'STRATÉGIE', 'album-digijef-02.png', 'Présentation des services DigiJef Agency', 'DigiJef Agency', 2025, array['Stratégie', 'Communication'], false, 2),
  ('une-voix-pour-la-marque', 'Une voix pour la marque', 'Un visuel social media qui transforme un message simple en rendez-vous identifiable dans le fil.', 'community', 'COMMUNITY', 'album-digijef-03.png', 'Visuel social media DigiJef Agency', 'DigiJef Agency', 2025, array['Social media', 'Contenu'], false, 3),
  ('carte-de-visite', 'Carte de visite', 'Un support print minimal et premium pour prolonger l’identité visuelle dans le monde réel.', 'creation', 'IDENTITÉ', 'album-carte-visite.jpg', 'Carte de visite bleue et dorée', null, 2025, array['Identité', 'Print'], false, 4),
  ('campagne-sneakers', 'Campagne sneakers', 'Une composition publicitaire énergique qui met le produit au centre d’un univers urbain.', 'creation', 'CAMPAGNE', 'album-sneakers.jpg', 'Affiche publicitaire de sneakers', null, 2025, array['Publicité', 'Art direction'], false, 5),
  ('campagne-produit', 'Campagne produit', 'Une piste créative pour donner de l’impact à une prise de parole produit et à ses déclinaisons.', 'strategie', 'MARKETING', 'album-sprite.jpg', 'Affiche publicitaire Sprite', null, 2025, array['Marketing', 'Création visuelle'], false, 6)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  category = excluded.category,
  label = excluded.label,
  image_url = excluded.image_url,
  alt_text = excluded.alt_text,
  client_name = excluded.client_name,
  year = excluded.year,
  tools = excluded.tools,
  featured = excluded.featured,
  sort_order = excluded.sort_order,
  updated_at = now();
