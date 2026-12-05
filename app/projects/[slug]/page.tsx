import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProjectBySlug, type Project } from '@/lib/projects';

const categoryLabels: Record<Project['category'], string> = {
  strategie: 'Stratégie',
  creation: 'Création',
  community: 'Community'
};

export default async function ProjectDetailPage({ params, searchParams }: { params: { slug: string }; searchParams: { lang?: string } }) {
  const locale = searchParams.lang === 'en' ? 'en' : 'fr';
  const english = locale === 'en';
  const project = await getProjectBySlug(params.slug, locale);
  if (!project || !project.published) notFound();

  const category = english ? { strategie: 'Strategy', creation: 'Creation', community: 'Community' }[project.category] : categoryLabels[project.category];
  return <main className="min-h-screen bg-soft px-6 py-10"><div className="mx-auto max-w-[1000px]"><Link href={`/?lang=${locale}#projects`} className="text-sm font-semibold underline underline-offset-4">← {english ? 'Back to projects' : 'Retour aux projets'}</Link><article className="mt-10 overflow-hidden rounded-[24px] border border-line bg-white"><div className="relative h-[min(58vw,520px)] min-h-[300px]"><Image src={project.image_url} alt={project.alt_text} fill sizes="(max-width: 1000px) 100vw, 1000px" className="object-cover" /></div><div className="p-8 sm:p-12"><span className="eyebrow">{category} · {english ? 'Project case study' : 'Fiche projet'}</span><h1 className="mt-4 font-display text-5xl font-semibold tracking-tight sm:text-7xl">{project.title}</h1><p className="mt-6 max-w-3xl text-xl leading-relaxed text-muted">{project.description}</p><div className="mt-8 grid gap-5 border-y border-line py-6 text-sm sm:grid-cols-3"><div><span className="block text-muted">{english ? 'Client' : 'Client'}</span><strong className="mt-1 block">{project.client_name ?? (english ? 'Personal project' : 'Projet personnel')}</strong></div><div><span className="block text-muted">{english ? 'Year' : 'Année'}</span><strong className="mt-1 block">{project.year ?? '—'}</strong></div><div><span className="block text-muted">{english ? 'Category' : 'Catégorie'}</span><strong className="mt-1 block">{category}</strong></div></div><div className="mt-8 flex flex-wrap gap-2">{project.tools.map((tool) => <span className="meta-chip" key={tool}>{tool}</span>)}</div><Link href={`/?lang=${locale}#contact`} className="button button-dark mt-10 inline-block">{english ? 'Talk about this project ↗' : 'Parler de ce projet ↗'}</Link></div></article></div></main>;
}
