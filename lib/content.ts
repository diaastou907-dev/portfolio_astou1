import { createSupabaseServerClient } from '@/lib/supabase-server';

export type AvailabilityBadge = 'en_poste' | 'en_stage' | 'disponible' | 'freelance';

export type SiteSettings = {
  maintenance_mode: boolean;
  maintenance_message: string;
  availability_badge: AvailabilityBadge;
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
  const [{ data: resources }, { data: certifications }, { data: settings }] = await Promise.all([
    supabase.from('resources').select('*').order('sort_order', { ascending: true }),
    supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
    supabase.from('site_settings').select('*').eq('id', true).maybeSingle()
  ]);
  return {
    resources: (resources ?? []) as Resource[],
    certifications: (certifications ?? []) as Certification[],
    settings: (settings ?? defaultSiteSettings) as SiteSettings
  };
}
