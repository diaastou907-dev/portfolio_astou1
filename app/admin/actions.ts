'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createSupabaseServerClient } from '@/lib/supabase-server';

const projectCategories = ['strategie', 'creation', 'community'] as const;
const resourceTypes = ['document', 'lien', 'video', 'cours', 'tutoriel'] as const;
const availabilityBadges = ['en_poste', 'en_stage', 'disponible', 'freelance'] as const;
const allowedFileTypes = new Set([
  'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png', 'image/jpeg', 'video/mp4'
]);

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim();
}

function optionalInteger(formData: FormData, key: string, fallback = 0) {
  const raw = value(formData, key);
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0) throw new Error(`Valeur invalide pour ${key}`);
  return parsed;
}

function safeHttpUrl(raw: string, field: string) {
  if (!raw) return null;
  let parsed: URL;
  try { parsed = new URL(raw); } catch { throw new Error(`URL invalide pour ${field}`); }
  if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error(`URL non autorisée pour ${field}`);
  return parsed.toString();
}

function safeAssetPath(raw: string) {
  if (!raw) throw new Error('Une image est requise');
  if (raw.startsWith('/')) return raw;
  return safeHttpUrl(raw, 'image_url') ?? '';
}

function optionalAssetPath(raw: string, field: string) {
  if (!raw) return null;
  if (raw.startsWith('/')) return raw;
  return safeHttpUrl(raw, field);
}

async function requireAdmin() {
  const supabase = createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error('Authentification requise');
  const { data: admin, error: adminError } = await supabase
    .from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
  if (adminError || !admin) throw new Error('Droits administrateur requis');
  return { supabase, user };
}

export async function login(formData: FormData) {
  const email = value(formData, 'email').toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) throw new Error('Email et mot de passe requis');
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error('Identifiants invalides');
  revalidatePath('/admin');
  redirect('/admin');
}

export async function logout() {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw new Error('La déconnexion n’a pas pu être effectuée');
  const cookieStore = cookies();
  for (const cookie of cookieStore.getAll()) {
    if (cookie.name.startsWith('sb-')) cookieStore.delete(cookie.name);
  }
  revalidatePath('/admin');
  redirect('/admin?logged_out=1');
}

export async function saveProfile(formData: FormData) {
  const { supabase } = await requireAdmin();
  const fullName = value(formData, 'full_name');
  const role = value(formData, 'role');
  const heroTitle = value(formData, 'hero_title');
  const heroDescription = value(formData, 'hero_description');
  const aboutTitle = value(formData, 'about_title');
  const aboutDescription = value(formData, 'about_description');
  const email = value(formData, 'email').toLowerCase();
  const availabilityBadge = value(formData, 'availability_badge');

  if (!fullName || fullName.length > 120) throw new Error('Le nom est requis et doit rester inférieur à 120 caractères');
  if (!role || role.length > 160) throw new Error('Le rôle est requis et doit rester inférieur à 160 caractères');
  if (!heroTitle || heroTitle.length > 180) throw new Error('Le titre Hero est requis et doit rester inférieur à 180 caractères');
  if (!heroDescription || heroDescription.length > 1000) throw new Error('La description Hero est requise et doit rester inférieure à 1000 caractères');
  if (!aboutTitle || aboutTitle.length > 180) throw new Error('Le titre À propos est requis et doit rester inférieur à 180 caractères');
  if (!aboutDescription || aboutDescription.length > 3000) throw new Error('La présentation est requise et doit rester inférieure à 3000 caractères');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Adresse email invalide');
  if (!availabilityBadges.includes(availabilityBadge as typeof availabilityBadges[number])) throw new Error('Badge de disponibilité invalide');

  const { error } = await supabase.from('profile').upsert({
    id: true,
    full_name: fullName,
    role,
    hero_title: heroTitle,
    hero_description: heroDescription,
    about_title: aboutTitle,
    about_description: aboutDescription,
    portrait_url: optionalAssetPath(value(formData, 'portrait_url'), 'portrait_url'),
    cv_url: optionalAssetPath(value(formData, 'cv_url'), 'cv_url'),
    email: email || null,
    whatsapp_url: safeHttpUrl(value(formData, 'whatsapp_url'), 'whatsapp_url'),
    availability_badge: availabilityBadge,
    updated_at: new Date().toISOString()
  });

  if (error) throw new Error('Le profil n’a pas pu être enregistré');
  const { error: settingsError } = await supabase.from('site_settings').upsert({
    id: true,
    availability_badge: availabilityBadge,
    updated_at: new Date().toISOString()
  });
  if (settingsError) throw new Error('Le badge de disponibilité n’a pas pu être synchronisé');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function saveSkill(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = value(formData, 'name');
  const description = value(formData, 'description');
  const category = value(formData, 'category');
  if (!name || name.length > 120) throw new Error('Le nom de la compétence est requis et doit rester inférieur à 120 caractères');
  if (description.length > 300) throw new Error('La description doit rester inférieure à 300 caractères');
  if (category.length > 80) throw new Error('La catégorie doit rester inférieure à 80 caractères');
  const payload = {
    name,
    description,
    category,
    sort_order: optionalInteger(formData, 'sort_order'),
    published: formData.get('published') === 'on',
    updated_at: new Date().toISOString()
  };
  const id = value(formData, 'id');
  const result = id
    ? await supabase.from('skills').update(payload).eq('id', id)
    : await supabase.from('skills').insert(payload);
  if (result.error) throw new Error('La compétence n’a pas pu être enregistrée');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteSkill(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('skills').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La compétence n’a pas pu être supprimée');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function saveProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const category = value(formData, 'category');
  if (!projectCategories.includes(category as typeof projectCategories[number])) throw new Error('Catégorie invalide');
  const slug = value(formData, 'slug').toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Slug invalide');
  const title = value(formData, 'title');
  const description = value(formData, 'description');
  const altText = value(formData, 'alt_text');
  if (!title || !description || !altText) throw new Error('Titre, description et texte alternatif requis');
  const tools = value(formData, 'tools').split(',').map((tool) => tool.trim()).filter(Boolean).slice(0, 12);
  const payload = {
    slug, title, description, category, label: value(formData, 'label'),
    client_name: value(formData, 'client_name') || null, image_url: safeAssetPath(value(formData, 'image_url')),
    alt_text: altText, year: optionalInteger(formData, 'year', 0) || null, tools,
    featured: formData.get('featured') === 'on', sort_order: optionalInteger(formData, 'sort_order'),
    published: formData.get('published') === 'on'
  };
  const id = value(formData, 'id');
  const result = id
    ? await supabase.from('projects').update(payload).eq('id', id)
    : await supabase.from('projects').insert(payload);
  if (result.error) throw new Error('Le projet n’a pas pu être enregistré');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('projects').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('Le projet n’a pas pu être supprimé');
  revalidatePath('/');
  revalidatePath('/admin');
}

async function uploadContentFile(
  supabase: ReturnType<typeof createSupabaseServerClient>, formData: FormData, field: string, folder: string
) {
  const entry = formData.get(field);
  if (!(entry instanceof File) || entry.size === 0) return null;
  if (entry.size > 10 * 1024 * 1024) throw new Error('Le fichier ne doit pas dépasser 10 Mo');
  if (!allowedFileTypes.has(entry.type)) throw new Error('Format de fichier non autorisé');
  const safeName = entry.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'file';
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from('educational-resources').upload(path, entry, { contentType: entry.type, upsert: false });
  if (error) throw new Error('Le fichier n’a pas pu être téléversé');
  return { path, url: supabase.storage.from('educational-resources').getPublicUrl(path).data.publicUrl };
}

export async function saveResource(formData: FormData) {
  const { supabase } = await requireAdmin();
  const resourceType = value(formData, 'resource_type');
  if (!resourceTypes.includes(resourceType as typeof resourceTypes[number])) throw new Error('Type de ressource invalide');
  const upload = await uploadContentFile(supabase, formData, 'file', 'resources');
  const externalUrl = safeHttpUrl(value(formData, 'url'), 'url');
  const id = value(formData, 'id');
  const payload = {
    title: value(formData, 'title'), description: value(formData, 'description'), resource_type: resourceType,
    url: externalUrl ?? upload?.url ?? null, file_path: upload?.path ?? (value(formData, 'file_path') || null),
    module: value(formData, 'module'), topic: value(formData, 'topic'), skill: value(formData, 'skill'),
    published: formData.get('published') === 'on', sort_order: optionalInteger(formData, 'sort_order')
  };
  if (!payload.title || (!payload.url && !payload.file_path)) throw new Error('Un titre et un lien ou fichier sont requis');
  const result = id
    ? await supabase.from('resources').update(payload).eq('id', id)
    : await supabase.from('resources').insert(payload);
  if (result.error) throw new Error('La ressource n’a pas pu être enregistrée');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteResource(formData: FormData) {
  const { supabase } = await requireAdmin();
  const path = value(formData, 'file_path');
  const { error } = await supabase.from('resources').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La ressource n’a pas pu être supprimée');
  if (path) await supabase.storage.from('educational-resources').remove([path]);
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function saveCertification(formData: FormData) {
  const { supabase } = await requireAdmin();
  const upload = await uploadContentFile(supabase, formData, 'file', 'certifications');
  const id = value(formData, 'id');
  const payload = {
    title: value(formData, 'title'), issuer: value(formData, 'issuer'), description: value(formData, 'description'),
    credential_id: value(formData, 'credential_id') || null,
    verification_url: safeHttpUrl(value(formData, 'verification_url'), 'verification_url'),
    obtained_at: value(formData, 'obtained_at') || null, document_path: upload?.url ?? (value(formData, 'document_path') || null),
    selected: formData.get('selected') === 'on', sort_order: optionalInteger(formData, 'sort_order')
  };
  if (!payload.title || !payload.issuer) throw new Error('Le titre et l’organisme sont requis');
  const result = id
    ? await supabase.from('certifications').update(payload).eq('id', id)
    : await supabase.from('certifications').insert(payload);
  if (result.error) throw new Error('La certification n’a pas pu être enregistrée');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteCertification(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('certifications').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La certification n’a pas pu être supprimée');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function saveSiteSettings(formData: FormData) {
  const { supabase } = await requireAdmin();
  const badge = value(formData, 'availability_badge');
  if (!availabilityBadges.includes(badge as typeof availabilityBadges[number])) throw new Error('Badge de disponibilité invalide');
  const { error } = await supabase.from('site_settings').upsert({
    id: true, maintenance_mode: formData.get('maintenance_mode') === 'on',
    maintenance_message: value(formData, 'maintenance_message') || 'Le portfolio revient très bientôt.',
    availability_badge: badge, updated_at: new Date().toISOString()
  });
  if (error) throw new Error('Les paramètres n’ont pas pu être enregistrés');
  revalidatePath('/');
  revalidatePath('/admin');
}
