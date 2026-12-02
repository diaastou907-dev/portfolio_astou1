'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase-server';

async function requireUser() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Authentification requise');
  const { data: admin } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!admin) throw new Error('Droits administrateur requis');
  return { supabase, user };
}

export async function login(formData: FormData) {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email: String(formData.get('email')), password: String(formData.get('password')) });
  if (error) throw new Error('Identifiants invalides');
  revalidatePath('/admin');
  redirect('/admin');
}

export async function logout() { const supabase = createSupabaseServerClient(); await supabase.auth.signOut(); revalidatePath('/admin'); redirect('/admin'); }

export async function saveProject(formData: FormData) {
  const { supabase } = await requireUser();
  const category = String(formData.get('category'));
  if (!['strategie', 'creation', 'community'].includes(category)) throw new Error('Catégorie invalide');
  const tools = String(formData.get('tools') || '').split(',').map((tool) => tool.trim()).filter(Boolean).slice(0, 12);
  const payload = { slug: String(formData.get('slug')), title: String(formData.get('title')), description: String(formData.get('description')), category, label: String(formData.get('label')), client_name: String(formData.get('client_name') || '') || null, image_url: String(formData.get('image_url')), alt_text: String(formData.get('alt_text')), year: Number(formData.get('year')) || null, tools, featured: formData.get('featured') === 'on', sort_order: Number(formData.get('sort_order')) || 0, published: formData.get('published') === 'on' };
  const id = String(formData.get('id') || '');
  if (id) await supabase.from('projects').update(payload).eq('id', id); else await supabase.from('projects').insert(payload);
  revalidatePath('/'); revalidatePath('/admin');
}

export async function deleteProject(formData: FormData) { const { supabase } = await requireUser(); await supabase.from('projects').delete().eq('id', String(formData.get('id'))); revalidatePath('/'); revalidatePath('/admin'); }

const resourceTypes = ['document', 'lien', 'video', 'cours', 'tutoriel'] as const;
const availabilityBadges = ['en_poste', 'en_stage', 'disponible', 'freelance'] as const;

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim();
}

async function uploadContentFile(supabase: ReturnType<typeof createSupabaseServerClient>, formData: FormData, field: string, folder: string) {
  const entry = formData.get(field);
  if (!(entry instanceof File) || entry.size === 0) return null;
  if (entry.size > 10 * 1024 * 1024) throw new Error('Le fichier ne doit pas dépasser 10 Mo');
  const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'image/png', 'image/jpeg', 'video/mp4'];
  if (!allowedTypes.includes(entry.type)) throw new Error('Format de fichier non autorisé');
  const safeName = entry.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from('educational-resources').upload(path, entry, { contentType: entry.type, upsert: false });
  if (error) throw new Error('Le fichier n’a pas pu être téléversé');
  return { path, url: supabase.storage.from('educational-resources').getPublicUrl(path).data.publicUrl };
}

export async function saveResource(formData: FormData) {
  const { supabase } = await requireUser();
  const resourceType = value(formData, 'resource_type');
  if (!resourceTypes.includes(resourceType as typeof resourceTypes[number])) throw new Error('Type de ressource invalide');
  const upload = await uploadContentFile(supabase, formData, 'file', 'resources');
  const id = value(formData, 'id');
  const payload = {
    title: value(formData, 'title'), description: value(formData, 'description'), resource_type: resourceType,
    url: value(formData, 'url') || upload?.url || null, file_path: upload?.path ?? (value(formData, 'file_path') || null),
    module: value(formData, 'module'), topic: value(formData, 'topic'), skill: value(formData, 'skill'),
    published: formData.get('published') === 'on', sort_order: Number(value(formData, 'sort_order')) || 0
  };
  if (!payload.title || (!payload.url && !payload.file_path)) throw new Error('Un titre et un lien ou fichier sont requis');
  const query = id ? supabase.from('resources').update(payload).eq('id', id) : supabase.from('resources').insert(payload);
  const { error } = await query;
  if (error) throw new Error('La ressource n’a pas pu être enregistrée');
  revalidatePath('/'); revalidatePath('/admin');
}

export async function deleteResource(formData: FormData) {
  const { supabase } = await requireUser();
  const path = value(formData, 'file_path');
  if (path) await supabase.storage.from('educational-resources').remove([path]);
  const { error } = await supabase.from('resources').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La ressource n’a pas pu être supprimée');
  revalidatePath('/'); revalidatePath('/admin');
}

export async function saveCertification(formData: FormData) {
  const { supabase } = await requireUser();
  const upload = await uploadContentFile(supabase, formData, 'file', 'certifications');
  const id = value(formData, 'id');
  const payload = {
    title: value(formData, 'title'), issuer: value(formData, 'issuer'), description: value(formData, 'description'),
    credential_id: value(formData, 'credential_id') || null, verification_url: value(formData, 'verification_url') || null,
    obtained_at: value(formData, 'obtained_at') || null, document_path: upload?.url ?? (value(formData, 'document_path') || null),
    selected: formData.get('selected') === 'on', sort_order: Number(value(formData, 'sort_order')) || 0
  };
  if (!payload.title || !payload.issuer) throw new Error('Le titre et l’organisme sont requis');
  const query = id ? supabase.from('certifications').update(payload).eq('id', id) : supabase.from('certifications').insert(payload);
  const { error } = await query;
  if (error) throw new Error('La certification n’a pas pu être enregistrée');
  revalidatePath('/'); revalidatePath('/admin');
}

export async function deleteCertification(formData: FormData) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from('certifications').delete().eq('id', value(formData, 'id'));
  if (error) throw new Error('La certification n’a pas pu être supprimée');
  revalidatePath('/'); revalidatePath('/admin');
}

export async function saveSiteSettings(formData: FormData) {
  const { supabase } = await requireUser();
  const badge = value(formData, 'availability_badge');
  if (!availabilityBadges.includes(badge as typeof availabilityBadges[number])) throw new Error('Badge de disponibilité invalide');
  const { error } = await supabase.from('site_settings').upsert({ id: true, maintenance_mode: formData.get('maintenance_mode') === 'on', maintenance_message: value(formData, 'maintenance_message') || 'Le portfolio revient très bientôt.', availability_badge: badge, updated_at: new Date().toISOString() });
  if (error) throw new Error('Les paramètres n’ont pas pu être enregistrés');
  revalidatePath('/'); revalidatePath('/admin');
}
