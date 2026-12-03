import { createSupabaseServerClient } from '@/lib/supabase-server';

export type AvailabilityBadge = 'en_poste' | 'en_stage' | 'disponible' | 'freelance';

export type SiteSettings = {
  maintenance_mode: boolean;
  maintenance_message: string;
  availability_badge: AvailabilityBadge;
};

export type Profile = {
  full_name: string;
  role: string;
  hero_title: string;
  hero_description: string;
  about_title: string;
  about_description: string;
  portrait_url: string | null;
  cv_url: string | null;
  email: string | null;
  whatsapp_url: string | null;
  availability_badge: AvailabilityBadge;
};

export type Skill = {
  id: string;
  name: string;
  description: string;
  category: string;
  sort_order: number;
  published: boolean;
};

export type Resource = {
  id: string;
  title: string;
  description: string;
  resource_type: 'document' | 'lien' | 'video' | 'cours' | 'tutoriel';
  url: string | null;
  file_path: string | null;
  module: string;
  topic: string;
  skill: string;
  published: boolean;
  sort_order: number;
};

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  description: string;
  credential_id: string | null;
  verification_url: string | null;
  obtained_at: string | null;
  document_path: string | null;
  selected: boolean;
  sort_order: number;
};

export const defaultSiteSettings: SiteSettings = {
  maintenance_mode: false,
  maintenance_message: 'Le portfolio revient très bientôt.',
  availability_badge: 'disponible'
};

export const defaultProfile: Profile = {
  full_name: 'Astou Dia',
  role: 'Référente digitale & Communication digitale',
  hero_title: 'Le digital, avec intention.',
  hero_description: 'J’imagine des stratégies, des contenus et des expériences qui donnent du sens aux marques.',
  about_title: 'Une présence qui connecte.',
  about_description: 'Formée à Orange Digital Center, je construis des passerelles entre les idées et les publics. Mon terrain de jeu : la communication digitale, la création graphique, le community management et la gestion de projets.\n\nJe crois aux messages simples, aux détails bien pensés et aux collaborations qui font avancer.',
  portrait_url: '/media/portrait-astou-dia.png',
  cv_url: '/cv',
  email: 'diaastou907@gmail.com',
  whatsapp_url: null,
  availability_badge: 'disponible'
};

export const defaultSkills: Skill[] = [
  { id: 'skill-1', name: 'Community Management', description: 'Stratégie · création · impact', category: 'Communication', sort_order: 1, published: true },
  { id: 'skill-2', name: 'Stratégie digitale', description: 'Stratégie · création · impact', category: 'Stratégie', sort_order: 2, published: true },
  { id: 'skill-3', name: 'Création graphique', description: 'Stratégie · création · impact', category: 'Création', sort_order: 3, published: true },
  { id: 'skill-4', name: 'Marketing digital', description: 'Stratégie · création · impact', category: 'Marketing', sort_order: 4, published: true },
  { id: 'skill-5', name: 'Gestion de projets', description: 'Stratégie · création · impact', category: 'Organisation', sort_order: 5, published: true },
  { id: 'skill-6', name: 'Audiovisuel & montage', description: 'Stratégie · création · impact', category: 'Création', sort_order: 6, published: true },
  { id: 'skill-7', name: 'Outils collaboratifs', description: 'Stratégie · création · impact', category: 'Organisation', sort_order: 7, published: true },
  { id: 'skill-8', name: 'Conception UI/UX', description: 'Stratégie · création · impact', category: 'Design', sort_order: 8, published: true }
];

export async function getProfile(): Promise<Profile> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('profile').select('*').eq('id', true).maybeSingle();
    if (error || !data) return defaultProfile;
    return { ...defaultProfile, ...data } as Profile;
  } catch {
    return defaultProfile;
  }
}

export async function getPublishedSkills(): Promise<Skill[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('skills').select('*').eq('published', true).order('sort_order', { ascending: true });
    if (error || !data?.length) return defaultSkills;
    return data as Skill[];
  } catch {
    return defaultSkills;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase.from('site_settings').select('maintenance_mode, maintenance_message, availability_badge').eq('id', true).maybeSingle();
    return data ? { ...defaultSiteSettings, ...data } as SiteSettings : defaultSiteSettings;
  } catch {
    return defaultSiteSettings;
  }
}

export async function getSelectedCertifications(): Promise<Certification[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase.from('certifications').select('*').eq('selected', true).order('sort_order', { ascending: true });
    return (data ?? []) as Certification[];
  } catch {
    return [];
  }
}

export async function getPublishedResources(): Promise<Resource[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase.from('resources').select('*').eq('published', true).order('sort_order', { ascending: true });
    return (data ?? []) as Resource[];
  } catch {
    return [];
  }
}

export async function getAdminContent() {
  const supabase = createSupabaseServerClient();
  const [{ data: resources }, { data: certifications }, { data: settings }, { data: profile }, { data: skills }] = await Promise.all([
    supabase.from('resources').select('*').order('sort_order', { ascending: true }),
    supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
    supabase.from('site_settings').select('*').eq('id', true).maybeSingle(),
    supabase.from('profile').select('*').eq('id', true).maybeSingle(),
    supabase.from('skills').select('*').order('sort_order', { ascending: true })
  ]);
  return {
    resources: (resources ?? []) as Resource[],
    certifications: (certifications ?? []) as Certification[],
    settings: (settings ?? defaultSiteSettings) as SiteSettings,
    profile: (profile ?? defaultProfile) as Profile,
    skills: (skills ?? defaultSkills) as Skill[]
  };
}
