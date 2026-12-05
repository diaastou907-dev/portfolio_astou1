create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  title_en text,
  description_en text,
  label_en text,
  alt_text_en text,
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

alter table public.projects add column if not exists title_en text;
alter table public.projects add column if not exists description_en text;
alter table public.projects add column if not exists label_en text;
alter table public.projects add column if not exists alt_text_en text;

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
  about_intro text not null default '',
  about_description text not null default '',
  full_name_en text,
  role_en text,
  hero_title_en text,
  hero_description_en text,
  about_title_en text,
  about_intro_en text,
  about_description_en text,
  portrait_url text,
  cv_url text,
  cv_path text,
  email text,
  whatsapp_url text,
  linkedin_url text,
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  availability_badge text not null default 'disponible'
    check (availability_badge in ('en_poste', 'en_stage', 'disponible', 'freelance')),
  updated_at timestamptz not null default now()
);

insert into public.profile (id) values (true) on conflict (id) do nothing;

alter table public.profile add column if not exists linkedin_url text;
alter table public.profile add column if not exists instagram_url text;
alter table public.profile add column if not exists facebook_url text;
alter table public.profile add column if not exists tiktok_url text;
alter table public.profile add column if not exists cv_path text;
alter table public.profile add column if not exists about_intro text not null default '';
alter table public.profile add column if not exists full_name_en text;
alter table public.profile add column if not exists role_en text;
alter table public.profile add column if not exists hero_title_en text;
alter table public.profile add column if not exists hero_description_en text;
alter table public.profile add column if not exists about_title_en text;
alter table public.profile add column if not exists about_intro_en text;
alter table public.profile add column if not exists about_description_en text;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists interests_public_order_idx on public.interests (published, sort_order);

create table if not exists public.languages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  level text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint languages_level_check check (level in ('Débutant', 'Intermédiaire', 'Courant', 'Bilingue', 'Natif'))
);

create index if not exists languages_public_order_idx on public.languages (published, sort_order);

alter table public.messages add column if not exists sender_name text;
alter table public.messages add column if not exists sender_email text;
alter table public.messages add column if not exists message text;
alter table public.messages add column if not exists is_read boolean not null default false;
alter table public.messages add column if not exists created_at timestamptz not null default now();

create index if not exists messages_created_at_idx
  on public.messages (created_at desc);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  name_en text,
  description_en text,
  category text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skills add column if not exists name_en text;
alter table public.skills add column if not exists description_en text;

create index if not exists skills_public_order_idx
  on public.skills (published, sort_order);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null check (entry_type in ('experience', 'formation')),
  title text not null,
  organization text not null default '',
  description text not null default '',
  location text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists experiences_public_order_idx
  on public.experiences (entry_type, published, sort_order);

insert into public.site_settings (id) values (true) on conflict (id) do nothing;

create table if not exists public.seo_settings (
  id boolean primary key default true check (id = true),
  title text not null default 'Astou Dia — Référente digitale',
  description text not null default 'Portfolio professionnel d’Astou Dia, stratégie et communication digitale.',
  canonical_url text not null default 'https://portfolioastou.vercel.app',
  og_image_url text,
  allow_indexing boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.seo_settings (id) values (true) on conflict (id) do nothing;

alter table public.admin_users enable row level security;
grant usage on schema public to authenticated;
grant select on public.admin_users to authenticated;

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
alter table public.seo_settings enable row level security;
alter table public.profile enable row level security;
alter table public.skills enable row level security;
alter table public.experiences enable row level security;
alter table public.messages enable row level security;
alter table public.interests enable row level security;
alter table public.languages enable row level security;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant select on public.interests to anon, authenticated;
grant insert, update, delete on public.interests to authenticated;
grant select on public.languages to anon, authenticated;
grant insert, update, delete on public.languages to authenticated;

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

drop policy if exists "Public can read SEO settings" on public.seo_settings;
create policy "Public can read SEO settings"
  on public.seo_settings for select using (true);

drop policy if exists "Admins can manage SEO settings" on public.seo_settings;
create policy "Admins can manage SEO settings"
  on public.seo_settings for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

grant select on public.seo_settings to anon, authenticated;
grant insert, update, delete on public.seo_settings to authenticated;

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

drop policy if exists "Public can read published experiences" on public.experiences;
create policy "Public can read published experiences"
  on public.experiences for select
  using (published = true);

drop policy if exists "Admins can manage experiences" on public.experiences;
create policy "Admins can manage experiences"
  on public.experiences for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read published interests" on public.interests;
create policy "Public can read published interests"
  on public.interests for select
  using (published = true);

drop policy if exists "Admins can manage interests" on public.interests;
create policy "Admins can manage interests"
  on public.interests for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read published languages" on public.languages;
create policy "Public can read published languages"
  on public.languages for select
  using (published = true);

drop policy if exists "Admins can manage languages" on public.languages;
create policy "Admins can manage languages"
  on public.languages for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can send messages" on public.messages;
create policy "Public can send messages"
  on public.messages for insert to anon, authenticated
  with check (
    char_length(trim(sender_name)) between 2 and 120
    and sender_email ~* '^[^@[:space:]]+@[^@[:space:]]+\\.[^@[:space:]]+$'
    and char_length(trim(message)) between 10 and 5000
  );

drop policy if exists "Admins can read messages" on public.messages;
create policy "Admins can read messages"
  on public.messages for select to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can update messages" on public.messages;
create policy "Admins can update messages"
  on public.messages for update to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can delete messages" on public.messages;
create policy "Admins can delete messages"
  on public.messages for delete to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()));

insert into storage.buckets (id, name, public)
values ('educational-resources', 'educational-resources', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('cv', 'cv', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('profile-media', 'profile-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read profile media" on storage.objects;
create policy "Public can read profile media"
  on storage.objects for select
  using (bucket_id = 'profile-media');

drop policy if exists "Admins can upload profile media" on storage.objects;
create policy "Admins can upload profile media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-media' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can update profile media" on storage.objects;
create policy "Admins can update profile media"
  on storage.objects for update to authenticated
  using (bucket_id = 'profile-media' and exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (bucket_id = 'profile-media' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can delete profile media" on storage.objects;
create policy "Admins can delete profile media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'profile-media' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Public can read CV files" on storage.objects;
create policy "Public can read CV files"
  on storage.objects for select
  using (bucket_id = 'cv');

drop policy if exists "Admins can upload CV files" on storage.objects;
create policy "Admins can upload CV files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'cv' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can update CV files" on storage.objects;
create policy "Admins can update CV files"
  on storage.objects for update to authenticated
  using (bucket_id = 'cv' and exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (bucket_id = 'cv' and exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can delete CV files" on storage.objects;
create policy "Admins can delete CV files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'cv' and exists (select 1 from public.admin_users where user_id = auth.uid()));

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
