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
const allowedPortraitTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);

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
  if (!email || !password) redirect('/admin?error=missing');
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect('/admin?error=invalid');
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
  const { supabase, user } = await requireAdmin();
  const fullName = value(formData, 'full_name');
  const role = value(formData, 'role');
  const heroTitle = value(formData, 'hero_title');
  const heroDescription = value(formData, 'hero_description');
  const aboutTitle = value(formData, 'about_title');
  const aboutDescription = value(formData, 'about_description');
  const aboutIntro = value(formData, 'about_intro') || aboutDescription.slice(0, 500);
  const email = value(formData, 'email').toLowerCase();
  const availabilityBadge = value(formData, 'availability_badge');
  const englishProfileFields = formData.has('full_name_en') ? {
    full_name_en: value(formData, 'full_name_en'),
    role_en: value(formData, 'role_en'),
    hero_title_en: value(formData, 'hero_title_en'),
    hero_description_en: value(formData, 'hero_description_en'),
    about_title_en: value(formData, 'about_title_en'),
    about_intro_en: value(formData, 'about_intro_en'),
    about_description_en: value(formData, 'about_description_en')
  } : {};

  if (!fullName || fullName.length > 120) throw new Error('Le nom est requis et doit rester inférieur à 120 caractères');
  if (!role || role.length > 160) throw new Error('Le rôle est requis et doit rester inférieur à 160 caractères');
  if (!heroTitle || heroTitle.length > 180) throw new Error('Le titre Hero est requis et doit rester inférieur à 180 caractères');
  if (!heroDescription || heroDescription.length > 1000) throw new Error('La description Hero est requise et doit rester inférieure à 1000 caractères');
  if (!aboutTitle || aboutTitle.length > 180) throw new Error('Le titre À propos est requis et doit rester inférieur à 180 caractères');
  if (!aboutDescription || aboutDescription.length > 3000) throw new Error('La présentation est requise et doit rester inférieure à 3000 caractères');
  if (Object.values(englishProfileFields).some((field) => field.length > 3000)) throw new Error('Les traductions anglaises sont trop longues');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Adresse email invalide');
  if (!availabilityBadges.includes(availabilityBadge as typeof availabilityBadges[number])) throw new Error('Badge de disponibilité invalide');

  if (!aboutIntro || aboutIntro.length > 500) throw new Error('Introduction À propos invalide');
  const portraitFile = formData.get('portrait_file');
  let portraitUrl = optionalAssetPath(value(formData, 'portrait_url'), 'portrait_url');
  if (portraitFile instanceof File && portraitFile.size > 0) {
    if (!allowedPortraitTypes.has(portraitFile.type)) throw new Error('Le portrait doit être au format JPG, PNG ou WebP');
    if (portraitFile.size > 5 * 1024 * 1024) throw new Error('Le portrait ne doit pas dépasser 5 Mo');
    const portraitPath = `profiles/${user.id}/portrait`;
    const { error: uploadError } = await supabase.storage.from('profile-media').upload(portraitPath, portraitFile, { contentType: portraitFile.type, upsert: true, cacheControl: '31536000' });
    if (uploadError) throw new Error('Le portrait n’a pas pu être téléversé');
    portraitUrl = `${supabase.storage.from('profile-media').getPublicUrl(portraitPath).data.publicUrl}?v=${Date.now()}`;
  }
  const { error } = await supabase.from('profile').upsert({
    id: true,
    full_name: fullName,
    role,
    hero_title: heroTitle,
    hero_description: heroDescription,
    about_title: aboutTitle,
    about_intro: aboutIntro,
    about_description: aboutDescription,
    ...englishProfileFields,
    portrait_url: portraitUrl,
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

export async function saveAbout(formData: FormData) {
  const { supabase } = await requireAdmin();
  const aboutTitle = value(formData, 'about_title');
  const aboutIntro = value(formData, 'about_intro');
  const aboutDescription = value(formData, 'about_description');
  if (!aboutIntro || aboutIntro.length > 500) throw new Error('Introduction À propos invalide');
  if (!aboutTitle || aboutTitle.length > 180) throw new Error('Le titre À propos est requis et doit rester inférieur à 180 caractères');
  if (!aboutDescription || aboutDescription.length > 3000) throw new Error('La présentation est requise et doit rester inférieure à 3000 caractères');
  const { error } = await supabase.from('profile').update({ about_title: aboutTitle, about_intro: aboutIntro, about_description: aboutDescription, updated_at: new Date().toISOString() }).eq('id', true);
  if (error) throw new Error('Le contenu À propos n’a pas pu être enregistré');
  revalidatePath('/');
  revalidatePath('/admin/about');
  redirect('/admin/about?success=saved');
}

export async function saveSkill(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = value(formData, 'name');
  const description = value(formData, 'description');
  const category = value(formData, 'category');
  const englishSkillFields = formData.has('name_en') ? {
    name_en: value(formData, 'name_en'),
    description_en: value(formData, 'description_en')
  } : {};
  if (Object.values(englishSkillFields).some((field) => field.length > 300)) throw new Error('La traduction anglaise doit rester inférieure à 300 caractères');
  if (!name || name.length > 120) throw new Error('Le nom de la compétence est requis et doit rester inférieur à 120 caractères');
  if (description.length > 300) throw new Error('La description doit rester inférieure à 300 caractères');
  if (category.length > 80) throw new Error('La catégorie doit rester inférieure à 80 caractères');
  const payload = {
    name,
    description,
    name_en: formData.has('name_en') ? value(formData, 'name_en') || null : null,
    description_en: formData.has('description_en') ? value(formData, 'description_en') || null : null,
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
  revalidatePath('/admin/skills');
}

export async function saveInterest(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = value(formData, 'name');
  const description = value(formData, 'description');
  if (!name || name.length > 120) throw new Error('Le centre d’intérêt est requis et doit rester inférieur à 120 caractères');
  if (description.length > 300) throw new Error('La description doit rester inférieure à 300 caractères');
  const payload = { name, description, sort_order: optionalInteger(formData, 'sort_order'), published: formData.get('published') === 'on', updated_at: new Date().toISOString() };
  const id = value(formData, 'id');
  const result = id ? await supabase.from('interests').update(payload).eq('id', id) : await supabase.from('interests').insert(payload);
  if (result.error) throw new Error('Le centre d’intérêt n’a pas pu être enregistré');
  revalidatePath('/');
  revalidatePath('/admin/interests');
}

export async function saveLanguage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = value(formData, 'name');
  const level = value(formData, 'level');
  const allowedLevels = ['Débutant', 'Intermédiaire', 'Courant', 'Bilingue', 'Natif'] as const;
  if (!name || name.length > 80) throw new Error('Le nom de la langue est requis et doit rester inférieur à 80 caractères');
  if (!allowedLevels.includes(level as typeof allowedLevels[number])) throw new Error('Niveau de langue invalide');
  const payload = { name, level, sort_order: optionalInteger(formData, 'sort_order'), published: formData.get('published') === 'on', updated_at: new Date().toISOString() };
  const id = value(formData, 'id');
  const result = id ? await supabase.from('languages').update(payload).eq('id', id) : await supabase.from('languages').insert(payload);
  if (result.error) throw new Error('La langue n’a pas pu être enregistrée');
  revalidatePath('/');
  revalidatePath('/admin/languages');
}

export async function deleteLanguage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('languages').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La langue n’a pas pu être supprimée');
  revalidatePath('/');
  revalidatePath('/admin/languages');
}

export async function deleteInterest(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('interests').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('Le centre d’intérêt n’a pas pu être supprimé');
  revalidatePath('/');
  revalidatePath('/admin/interests');
}

export async function deleteSkill(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('skills').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La compétence n’a pas pu être supprimée');
  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/skills');
}

export async function saveExperience(formData: FormData) {
  const { supabase } = await requireAdmin();
  const entryType = value(formData, 'entry_type');
  const title = value(formData, 'title');
  const organization = value(formData, 'organization');
  const description = value(formData, 'description');
  const location = value(formData, 'location');
  const startDate = value(formData, 'start_date');
  const endDate = value(formData, 'end_date');
  if (!['experience', 'formation'].includes(entryType)) throw new Error('Type de parcours invalide');
  if (!title || title.length > 160) throw new Error('Le titre est requis et doit rester inférieur à 160 caractères');
  if (organization.length > 160) throw new Error('L’organisation doit rester inférieure à 160 caractères');
  if (!description || description.length > 1200) throw new Error('La description est requise et doit rester inférieure à 1200 caractères');
  if (location.length > 120) throw new Error('Le lieu doit rester inférieur à 120 caractères');
  if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) throw new Error('Date de début invalide');
  if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) throw new Error('Date de fin invalide');
  if (startDate && endDate && endDate < startDate) throw new Error('La date de fin doit être postérieure à la date de début');
  const isCurrent = formData.get('is_current') === 'on';
  const payload = {
    entry_type: entryType,
    title,
    organization,
    description,
    location: location || null,
    start_date: startDate || null,
    end_date: isCurrent ? null : endDate || null,
    is_current: isCurrent,
    sort_order: optionalInteger(formData, 'sort_order'),
    published: formData.get('published') === 'on',
    updated_at: new Date().toISOString()
  };
  const id = value(formData, 'id');
  const result = id
    ? await supabase.from('experiences').update(payload).eq('id', id)
    : await supabase.from('experiences').insert(payload);
  if (result.error) throw new Error('Le parcours n’a pas pu être enregistré');
  revalidatePath('/');
  revalidatePath('/admin');
}

export async function deleteExperience(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('experiences').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('Le parcours n’a pas pu être supprimé');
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
  revalidatePath('/admin/resources');
}

export async function deleteResource(formData: FormData) {
  const { supabase } = await requireAdmin();
  const path = value(formData, 'file_path');
  const { error } = await supabase.from('resources').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La ressource n’a pas pu être supprimée');
  if (path) await supabase.storage.from('educational-resources').remove([path]);
  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/resources');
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
  revalidatePath('/admin/certifications');
}

export async function deleteCertification(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('certifications').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La certification n’a pas pu être supprimée');
  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/certifications');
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

export async function saveContactSettings(formData: FormData) {
  const { supabase } = await requireAdmin();
  const email = value(formData, 'email').toLowerCase();
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Adresse email invalide');
  const payload = {
    email: email || null,
    whatsapp_url: safeHttpUrl(value(formData, 'whatsapp_url'), 'whatsapp_url'),
    linkedin_url: safeHttpUrl(value(formData, 'linkedin_url'), 'linkedin_url'),
    instagram_url: safeHttpUrl(value(formData, 'instagram_url'), 'instagram_url'),
    facebook_url: safeHttpUrl(value(formData, 'facebook_url'), 'facebook_url'),
    tiktok_url: safeHttpUrl(value(formData, 'tiktok_url'), 'tiktok_url'),
    updated_at: new Date().toISOString()
  };
  const { error } = await supabase.from('profile').update(payload).eq('id', true);
  if (error) throw new Error('Les coordonnées n’ont pas pu être enregistrées');
  revalidatePath('/');
  revalidatePath('/admin/contact');
}

export async function markMessageRead(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('messages').update({ is_read: true }).eq('id', value(formData, 'id'));
  if (error) throw new Error('Le message n’a pas pu être marqué comme lu');
  revalidatePath('/admin/contact');
}

export async function deleteMessage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from('messages').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('Le message n’a pas pu être supprimé');
  revalidatePath('/admin/contact');
}

export async function saveCv(formData: FormData) {
  const { supabase } = await requireAdmin();
  const entry = formData.get('file');
  if (!(entry instanceof File) || entry.size === 0) throw new Error('Sélectionne un fichier PDF');
  if (entry.size > 10 * 1024 * 1024) throw new Error('Le CV ne doit pas dépasser 10 Mo');
  if (entry.type !== 'application/pdf' || !entry.name.toLowerCase().endsWith('.pdf')) throw new Error('Seuls les fichiers PDF sont autorisés');
  const { data: current } = await supabase.from('profile').select('cv_path').eq('id', true).maybeSingle();
  const safeName = entry.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'cv.pdf';
  const path = `cv/${crypto.randomUUID()}-${safeName}`;
  const { error: uploadError } = await supabase.storage.from('cv').upload(path, entry, { contentType: 'application/pdf', upsert: false });
  if (uploadError) throw new Error('Le CV n’a pas pu être téléversé');
  const url = supabase.storage.from('cv').getPublicUrl(path).data.publicUrl;
  const { error: updateError } = await supabase.from('profile').update({ cv_url: url, cv_path: path, updated_at: new Date().toISOString() }).eq('id', true);
  if (updateError) {
    console.error('[admin-cv] Profile update failed', { code: updateError.code, message: updateError.message, details: updateError.details, hint: updateError.hint });
    await supabase.storage.from('cv').remove([path]);
    throw new Error('Le lien du CV n’a pas pu être enregistré');
  }
  if (current?.cv_path) await supabase.storage.from('cv').remove([current.cv_path]);
  revalidatePath('/');
  revalidatePath('/cv');
  revalidatePath('/admin/cv');
  redirect('/admin/cv?success=cv_published');
}

export async function deleteCv() {
  const { supabase } = await requireAdmin();
  const { data: current } = await supabase.from('profile').select('cv_path').eq('id', true).maybeSingle();
  if (current?.cv_path) await supabase.storage.from('cv').remove([current.cv_path]);
  const { error } = await supabase.from('profile').update({ cv_url: null, cv_path: null, updated_at: new Date().toISOString() }).eq('id', true);
  if (error) throw new Error('Le CV n’a pas pu être supprimé');
  revalidatePath('/');
  revalidatePath('/cv');
  revalidatePath('/admin/cv');
  redirect('/admin/cv?success=cv_deleted');
}

export async function saveSeoSettings(formData: FormData) {
  const { supabase } = await requireAdmin();
  const title = value(formData, 'title');
  const description = value(formData, 'description');
  const canonicalUrl = safeHttpUrl(value(formData, 'canonical_url'), 'canonical_url');
  const ogImageUrl = optionalAssetPath(value(formData, 'og_image_url'), 'og_image_url');
  if (!title || title.length > 120) throw new Error('Le titre SEO est requis et doit rester inférieur à 120 caractères');
  if (!description || description.length > 300) throw new Error('La description SEO est requise et doit rester inférieure à 300 caractères');
  if (!canonicalUrl) throw new Error('L’URL canonique est requise');
  const { error } = await supabase.from('seo_settings').upsert({ id: true, title, description, canonical_url: canonicalUrl, og_image_url: ogImageUrl, allow_indexing: formData.get('allow_indexing') === 'on', updated_at: new Date().toISOString() });
  if (error) throw new Error('Les réglages SEO n’ont pas pu être enregistrés');
  revalidatePath('/');
  revalidatePath('/admin/seo');
  revalidatePath('/robots.txt');
  revalidatePath('/sitemap.xml');
  redirect('/admin/seo?success=saved');
}

export async function updateAdminPassword(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const currentPassword = value(formData, 'current_password');
  const password = value(formData, 'password');
  const confirmation = value(formData, 'password_confirmation');
  if (!currentPassword) redirect('/admin/security?error=current_password_required');
  if (!user.email) redirect('/admin/security?error=email_missing');
  const { error: currentPasswordError } = await supabase.auth.signInWithPassword({ email: user.email, password: currentPassword });
  if (currentPasswordError) redirect('/admin/security?error=current_password_invalid');
  if (password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    redirect('/admin/security?error=password_weak');
  }
  if (password !== confirmation) redirect('/admin/security?error=password_mismatch');
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect('/admin/security?error=password_update_failed');
  revalidatePath('/admin/security');
  redirect('/admin/security?success=password_updated');
}
