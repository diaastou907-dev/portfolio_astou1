import { AdminModulePlaceholder } from '@/components/AdminModulePlaceholder';

const modules: Record<string, { eyebrow: string; title: string; description: string }> = {
  about: { eyebrow: '03 · À propos', title: 'À propos', description: 'Gestion du manifeste, de la présentation et des points forts du parcours.' },
  experience: { eyebrow: '06 · Parcours', title: 'Expériences et formations', description: 'Gestion de la chronologie professionnelle et des formations.' },
  contact: { eyebrow: '07 · Contact', title: 'Contact et réseaux', description: 'Gestion de l’adresse email, du téléphone et des liens sociaux.' },
  cv: { eyebrow: '08 · CV', title: 'CV', description: 'Remplacement et publication du CV visible depuis le portfolio.' },
  appearance: { eyebrow: '09 · Apparence', title: 'Apparence', description: 'Gestion des réglages visuels sans modifier les règles de design.' },
  seo: { eyebrow: '10 · SEO', title: 'SEO', description: 'Gestion du titre, de la description, de l’URL canonique et de l’image sociale.' },
  messages: { eyebrow: '11 · Messages', title: 'Messages reçus', description: 'Lecture, classement et archivage des demandes envoyées depuis le formulaire de contact.' },
  security: { eyebrow: '12 · Sécurité', title: 'Sécurité', description: 'Gestion des accès administrateurs et rappel des contrôles de sécurité.' }
};

export default async function AdminModulePage({ params }: { params: { module: string } }) {
  const moduleConfig = modules[params.module];
  if (!moduleConfig) return <AdminModulePlaceholder eyebrow="Module" title="Module en préparation" description="Cette route existe mais son contenu n’est pas encore activé." />;
  return <AdminModulePlaceholder {...moduleConfig} />;
}
