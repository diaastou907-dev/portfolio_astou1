import { createSupabaseServerClient } from '@/lib/supabase-server';

export type AvailabilityBadge = 'en_poste' | 'en_stage' | 'disponible' | 'freelance';

export type SiteSettings = {
  maintenance_mode: boolean;
  maintenance_message: string;
  availability_badge: AvailabilityBadge;
};

export type SeoSettings = {
  title: string;
  description: string;
  canonical_url: string;
  og_image_url: string | null;
  allow_indexing: boolean;
};

export type Profile = {
  full_name: string;
  role: string;
  hero_title: string;
  hero_description: string;
  about_title: string;
  about_intro: string;
  about_description: string;
  full_name_en: string | null;
  role_en: string | null;
  hero_title_en: string | null;
  hero_description_en: string | null;
  about_title_en: string | null;
  about_intro_en: string | null;
  about_description_en: string | null;
  portrait_url: string | null;
  cv_url: string | null;
  cv_path: string | null;
  email: string | null;
  whatsapp_url: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  availability_badge: AvailabilityBadge;
};

export type Interest = {
  id: string;
  name: string;
  description: string;
  sort_order: number;
  published: boolean;
};

export type Language = {
  id: string;
  name: string;
  level: 'Débutant' | 'Intermédiaire' | 'Courant' | 'Bilingue' | 'Natif';
  sort_order: number;
  published: boolean;
};

export type Message = {
  id: string;
  sender_name: string;
  sender_email: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type Skill = {
  id: string;
  name: string;
  description: string;
  name_en: string | null;
  description_en: string | null;
  category: string;
  sort_order: number;
  published: boolean;
};

export type Experience = {
  id: string;
  entry_type: 'experience' | 'formation';
  title: string;
  organization: string;
  description: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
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

export const defaultSeoSettings: SeoSettings = {
  title: 'Astou Dia — Référente digitale',
  description: 'Portfolio professionnel d’Astou Dia, stratégie et communication digitale.',
  canonical_url: 'https://portfolioastou.vercel.app',
  og_image_url: null,
  allow_indexing: true
};

export const defaultProfile: Profile = {
  full_name: 'Astou Dia',
  role: 'Référente digitale & Communication digitale',
  hero_title: 'Le digital, avec intention.',
  hero_description: 'J’imagine des stratégies, des contenus et des expériences qui donnent du sens aux marques.',
  about_title: 'Une présence qui connecte.',
  about_intro: 'Je crée des passerelles entre les idées, les marques et les publics grâce à une approche à la fois stratégique, créative et humaine.',
  about_description: 'Formée à Orange Digital Center, je construis des passerelles entre les idées et les publics. Mon terrain de jeu : la communication digitale, la création graphique, le community management et la gestion de projets.\n\nJe crois aux messages simples, aux détails bien pensés et aux collaborations qui font avancer.',
  full_name_en: 'Astou Dia',
  role_en: 'Digital communications specialist',
  hero_title_en: 'Digital, with intention.',
  hero_description_en: 'I imagine strategies, content and experiences that give brands meaning.',
  about_title_en: 'A presence that connects.',
  about_intro_en: 'I build bridges between ideas, brands and audiences through a strategic, creative and human approach.',
  about_description_en: 'Trained at Orange Digital Center, I create connections between ideas and audiences. My fields include digital communication, graphic design, community management and project management.\n\nI believe in simple messages, thoughtful details and collaborations that move projects forward.',
  portrait_url: '/media/portrait-astou-dia.png',
  cv_url: '/cv',
  cv_path: null,
  email: 'diaastou907@gmail.com',
  whatsapp_url: null,
  linkedin_url: 'https://www.linkedin.com/in/astou-dia-81a666318',
  instagram_url: null,
  facebook_url: null,
  tiktok_url: null,
  availability_badge: 'disponible'
};

export const defaultSkills: Skill[] = [
  { id: 'skill-1', name: 'Community Management', description: 'Animation des communautés, publication et modération.', category: 'Communication digitale', sort_order: 1, published: true },
  { id: 'skill-2', name: 'Stratégie de communication digitale', description: 'Planifier une présence digitale cohérente et orientée objectifs.', category: 'Communication', sort_order: 2, published: true },
  { id: 'skill-3', name: 'Création graphique', description: 'Concevoir des visuels adaptés aux supports digitaux.', category: 'Création', sort_order: 3, published: true },
  { id: 'skill-4', name: 'Marketing digital', description: 'Déployer des actions digitales pour accroître visibilité et engagement.', category: 'Marketing', sort_order: 4, published: true },
  { id: 'skill-5', name: 'Gestion de projets', description: 'Organiser les étapes, les ressources et le suivi des livrables.', category: 'Organisation', sort_order: 5, published: true },
  { id: 'skill-6', name: 'Audiovisuel et montage vidéo', description: 'Produire et monter des contenus audiovisuels pour le digital.', category: 'Création', sort_order: 6, published: true },
  { id: 'skill-7', name: 'Outils collaboratifs', description: 'Coordonner le travail avec les outils collaboratifs.', category: 'Organisation', sort_order: 7, published: true },
  { id: 'skill-8', name: 'Conception UI/UX', description: 'Structurer des interfaces claires centrées sur l’utilisateur.', category: 'Design', sort_order: 8, published: true }
].map((skill) => ({
  ...skill,
  name_en: ({
    'skill-1': 'Community management',
    'skill-2': 'Digital communication strategy',
    'skill-3': 'Graphic design',
    'skill-4': 'Digital marketing',
    'skill-5': 'Project management',
    'skill-6': 'Audiovisual production and video editing',
    'skill-7': 'Collaboration tools',
    'skill-8': 'UI/UX design'
  } as Record<string, string>)[skill.id] ?? null,
  description_en: ({
    'skill-1': 'Community engagement, publishing and moderation.',
    'skill-2': 'Plan a consistent digital presence focused on clear objectives.',
    'skill-3': 'Create visuals adapted to digital channels.',
    'skill-4': 'Deploy digital actions to increase visibility and engagement.',
    'skill-5': 'Organize project stages, resources and deliverable tracking.',
    'skill-6': 'Produce and edit audiovisual content for digital platforms.',
    'skill-7': 'Coordinate teamwork with collaborative tools.',
    'skill-8': 'Structure clear, user-centered interfaces.'
  } as Record<string, string>)[skill.id] ?? null
}));

export const defaultInterests: Interest[] = [
  { id: 'interest-1', name: 'Création visuelle', description: 'Explorer les idées par l’image et la direction artistique.', sort_order: 1, published: true },
  { id: 'interest-2', name: 'Veille digitale', description: 'Rester curieuse des usages, outils et tendances numériques.', sort_order: 2, published: true },
  { id: 'interest-3', name: 'Lecture', description: 'Nourrir ma réflexion et élargir mes perspectives.', sort_order: 3, published: true },
  { id: 'interest-4', name: 'Collaborations', description: 'Apprendre et construire avec des profils complémentaires.', sort_order: 4, published: true }
];

export const defaultLanguages: Language[] = [
  { id: 'language-1', name: 'Français', level: 'Courant', sort_order: 1, published: true },
  { id: 'language-2', name: 'Wolof', level: 'Courant', sort_order: 2, published: true }
];

export const defaultExperiences: Experience[] = [
  { id: 'experience-1', entry_type: 'experience', title: 'Référente digitale & Communication digitale', organization: '', description: 'Développement de compétences en stratégie, contenus, création graphique et coordination de projets digitaux.', location: 'Dakar', start_date: '2024-01-01', end_date: null, is_current: true, sort_order: 1, published: true },
  { id: 'experience-2', entry_type: 'formation', title: 'Communication digitale', organization: 'Orange Digital Center', description: 'Parcours de formation orienté numérique, communication digitale et professionnalisation.', location: 'Dakar', start_date: null, end_date: null, is_current: false, sort_order: 2, published: true }
];

export type Locale = 'fr' | 'en';

function localizeSkill(skill: Skill, locale: Locale): Skill {
  if (locale === 'fr') return skill;
  return { ...skill, name: skill.name_en || skill.name, description: skill.description_en || skill.description };
}

function mergeSkillDefaults(skill: Skill): Skill {
  const fallback = defaultSkills.find((item) => item.name === skill.name);
  if (!fallback) return skill;
  return {
    ...fallback,
    ...skill,
    name_en: skill.name_en || fallback.name_en,
    description_en: skill.description_en || fallback.description_en
  };
}

function localizeProfile(profile: Profile, locale: Locale): Profile {
  if (locale === 'fr') return profile;
  return {
    ...profile,
    full_name: profile.full_name_en || profile.full_name,
    role: profile.role_en || profile.role,
    hero_title: profile.hero_title_en || profile.hero_title,
    hero_description: profile.hero_description_en || profile.hero_description,
    about_title: profile.about_title_en || profile.about_title,
    about_intro: profile.about_intro_en || profile.about_intro,
    about_description: profile.about_description_en || profile.about_description
  };
}

export async function getProfile(locale: Locale = 'fr'): Promise<Profile> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('profile').select('*').eq('id', true).maybeSingle();
    if (error || !data) return localizeProfile(defaultProfile, locale);
    return localizeProfile({ ...defaultProfile, ...data } as Profile, locale);
  } catch {
    return localizeProfile(defaultProfile, locale);
  }
}

export async function getPublishedSkills(locale: Locale = 'fr'): Promise<Skill[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('skills').select('*').eq('published', true).order('sort_order', { ascending: true });
    if (error || !data?.length) return defaultSkills.map((skill) => localizeSkill(skill, locale));
    return (data as Skill[]).map((skill) => localizeSkill(mergeSkillDefaults(skill), locale));
  } catch {
    return defaultSkills.map((skill) => localizeSkill(skill, locale));
  }
}

export async function getPublishedInterests(): Promise<Interest[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('interests').select('*').eq('published', true).order('sort_order', { ascending: true });
    if (error || !data?.length) return defaultInterests;
    return data as Interest[];
  } catch {
    return defaultInterests;
  }
}

export async function getPublishedLanguages(): Promise<Language[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('languages').select('*').eq('published', true).order('sort_order', { ascending: true });
    if (error || !data?.length) return defaultLanguages;
    return data as Language[];
  } catch {
    return defaultLanguages;
  }
}

export async function getPublishedExperiences(): Promise<Experience[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('experiences').select('*').eq('published', true).order('sort_order', { ascending: true });
    if (error || !data?.length) return defaultExperiences;
    return data as Experience[];
  } catch {
    return defaultExperiences;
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

export async function getSeoSettings(): Promise<SeoSettings> {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase.from('seo_settings').select('title, description, canonical_url, og_image_url, allow_indexing').eq('id', true).maybeSingle();
    return data ? { ...defaultSeoSettings, ...data } as SeoSettings : defaultSeoSettings;
  } catch {
    return defaultSeoSettings;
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
  const [{ data: resources }, { data: certifications }, { data: settings }, { data: profile }, { data: skills }, { data: experiences }, { data: messages }, { data: seo }, { data: interests }, { data: languages }] = await Promise.all([
    supabase.from('resources').select('*').order('sort_order', { ascending: true }),
    supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
    supabase.from('site_settings').select('*').eq('id', true).maybeSingle(),
    supabase.from('profile').select('*').eq('id', true).maybeSingle(),
    supabase.from('skills').select('*').order('sort_order', { ascending: true }),
    supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
    supabase.from('messages').select('*').order('created_at', { ascending: false }),
    supabase.from('seo_settings').select('*').eq('id', true).maybeSingle(),
    supabase.from('interests').select('*').order('sort_order', { ascending: true }),
    supabase.from('languages').select('*').order('sort_order', { ascending: true })
  ]);
  return {
    resources: (resources ?? []) as Resource[],
    certifications: (certifications ?? []) as Certification[],
    settings: (settings ?? defaultSiteSettings) as SiteSettings,
    profile: (profile ?? defaultProfile) as Profile,
    skills: (skills ?? defaultSkills) as Skill[],
    experiences: (experiences ?? defaultExperiences) as Experience[],
    messages: (messages ?? []) as Message[],
    seo: (seo ?? defaultSeoSettings) as SeoSettings,
    interests: (interests ?? defaultInterests) as Interest[],
    languages: (languages ?? defaultLanguages) as Language[]
  };
}
