export type ProjectCategory = 'strategie' | 'creation' | 'community';

export type Project = {
  id: string;
  slug: string;
  title: string;
  description: string;
  title_en: string | null;
  description_en: string | null;
  label_en: string | null;
  alt_text_en: string | null;
  category: ProjectCategory;
  label: string;
  image_url: string;
  alt_text: string;
  client_name: string | null;
  year: number | null;
  tools: string[];
  featured: boolean;
  sort_order: number;
  published: boolean;
};

export const fallbackProjects: Project[] = [
  { id: '1', slug: 'sauce-yeup-amna', title: 'Sauce Yeup Amna', description: 'Une affiche expressive pensée pour donner une présence visuelle chaleureuse à une marque locale.', category: 'creation', label: 'IDENTITÉ · CONTENU', image_url: '/media/album-digijef-01.png', alt_text: 'Affiche créative Sauce Yeup Amna', client_name: 'DigiJef Agency', year: 2025, tools: ['Canva', 'Direction artistique'], featured: true, sort_order: 1, published: true },
  { id: '2', slug: 'digijef-agency', title: 'DigiJef Agency', description: 'Présentation de services et hiérarchisation des offres pour clarifier le positionnement d’une agence.', category: 'strategie', label: 'STRATÉGIE', image_url: '/media/album-digijef-02.png', alt_text: 'Présentation des services DigiJef Agency', client_name: 'DigiJef Agency', year: 2025, tools: ['Stratégie', 'Communication'], featured: false, sort_order: 2, published: true },
  { id: '3', slug: 'une-voix-pour-la-marque', title: 'Une voix pour la marque', description: 'Un visuel social media qui transforme un message simple en rendez-vous identifiable dans le fil.', category: 'community', label: 'COMMUNITY', image_url: '/media/album-digijef-03.png', alt_text: 'Visuel social media DigiJef Agency', client_name: 'DigiJef Agency', year: 2025, tools: ['Social media', 'Contenu'], featured: false, sort_order: 3, published: true },
  { id: '4', slug: 'carte-de-visite', title: 'Carte de visite', description: 'Un support print minimal et premium pour prolonger l’identité visuelle dans le monde réel.', category: 'creation', label: 'IDENTITÉ', image_url: '/media/album-carte-visite.jpg', alt_text: 'Carte de visite bleue et dorée', client_name: null, year: 2025, tools: ['Identité', 'Print'], featured: false, sort_order: 4, published: true },
  { id: '5', slug: 'campagne-sneakers', title: 'Campagne sneakers', description: 'Une composition publicitaire énergique qui met le produit au centre d’un univers urbain.', category: 'creation', label: 'CAMPAGNE', image_url: '/media/album-sneakers.jpg', alt_text: 'Affiche publicitaire de sneakers', client_name: null, year: 2025, tools: ['Publicité', 'Art direction'], featured: false, sort_order: 5, published: true },
  { id: '6', slug: 'campagne-produit', title: 'Campagne produit', description: 'Une piste créative pour donner de l’impact à une prise de parole produit et à ses déclinaisons.', category: 'strategie', label: 'MARKETING', image_url: '/media/album-sprite.jpg', alt_text: 'Affiche publicitaire Sprite', client_name: null, year: 2025, tools: ['Marketing', 'Création visuelle'], featured: false, sort_order: 6, published: true }
].map((project) => {
  const translations: Record<string, Pick<Project, 'title_en' | 'description_en' | 'label_en' | 'alt_text_en'>> = {
    'sauce-yeup-amna': { title_en: 'Sauce Yeup Amna', description_en: 'An expressive poster designed to give a local brand a warm visual presence.', label_en: 'IDENTITY · CONTENT', alt_text_en: 'Creative Sauce Yeup Amna poster' },
    'digijef-agency': { title_en: 'DigiJef Agency', description_en: 'Service presentation and offer hierarchy to clarify an agency’s positioning.', label_en: 'STRATEGY', alt_text_en: 'DigiJef Agency service presentation' },
    'une-voix-pour-la-marque': { title_en: 'A voice for the brand', description_en: 'A social media visual that turns a simple message into a recognizable moment in the feed.', label_en: 'COMMUNITY', alt_text_en: 'DigiJef Agency social media visual' },
    'carte-de-visite': { title_en: 'Business card', description_en: 'A minimal, premium print asset extending the visual identity into the real world.', label_en: 'IDENTITY', alt_text_en: 'Blue and gold business card' },
    'campagne-sneakers': { title_en: 'Sneakers campaign', description_en: 'An energetic advertising composition placing the product at the heart of an urban world.', label_en: 'CAMPAIGN', alt_text_en: 'Sneakers advertising poster' },
    'campagne-produit': { title_en: 'Product campaign', description_en: 'A creative direction giving impact to a product message and its variations.', label_en: 'MARKETING', alt_text_en: 'Sprite advertising poster' }
  };
  return { ...project, ...translations[project.slug] } as Project;
});

function localizeProject(project: Project, locale: 'fr' | 'en'): Project {
  if (locale === 'fr') return project;
  return { ...project, title: project.title_en || project.title, description: project.description_en || project.description, label: project.label_en || project.label, alt_text: project.alt_text_en || project.alt_text };
}

export async function getProjects(locale: 'fr' | 'en' = 'fr'): Promise<Project[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fallbackProjects.map((project) => localizeProject(project, locale));
  try {
    const response = await fetch(`${url}/rest/v1/projects?select=*&published=eq.true&order=sort_order.asc`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, next: { revalidate: 60 } });
    if (!response.ok) return fallbackProjects.map((project) => localizeProject(project, locale));
    const projects = (await response.json()) as Project[];
    return projects.length ? projects.map((project) => localizeProject({ ...fallbackProjects.find((item) => item.slug === project.slug), ...project } as Project, locale)) : fallbackProjects.map((project) => localizeProject(project, locale));
  } catch { return fallbackProjects.map((project) => localizeProject(project, locale)); }
}

export async function getProjectBySlug(slug: string, locale: 'fr' | 'en' = 'fr'): Promise<Project | null> {
  const projects = await getProjects(locale);
  return projects.find((project) => project.slug === slug) ?? null;
}
