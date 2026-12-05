import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProjectBySlug, type Project } from '@/lib/projects';

const categoryLabels: Record<Project['category'], string> = {
  strategie: 'Stratégie',
  creation: 'Création',
  community: 'Community'
};

export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const project = await getProjectBySlug(params.slug);
  if (!project || !project.published) notFound();

  return <main className="min-h-screen bg-soft px-6 py-10"><div className="mx-auto max-w-[1000px]"><Link href="/#projects" className="text-sm font-semibold underline underline-offset-4">← Retour aux projets</Link><article className="mt-10 overflow-hidden rounded-[24px] border border-line bg-white"><div className="relative h-[min(58vw,520px)] min-h-[300px]"><Image src={project.image_url} alt={project.alt_text} fill sizes="(max-width: 1000px) 100vw, 1000px" className="object-cover" /></div><div className="p-8 sm:p-12"><span className="eyebrow">{categoryLabels[project.category]} · Fiche projet</span><h1 className="mt-4 font-display text-5xl font-semibold tracking-tight sm:text-7xl">{project.title}</h1><p className="mt-6 max-w-3xl text-xl leading-relaxed text-muted">{project.description}</p><div className="mt-8 grid gap-5 border-y border-line py-6 text-sm sm:grid-cols-3"><div><span className="block text-muted">Client</span><strong className="mt-1 block">{project.client_name ?? 'Projet personnel'}</strong></div><div><span className="block text-muted">Année</span><strong className="mt-1 block">{project.year ?? '—'}</strong></div><div><span className="block text-muted">Catégorie</span><strong className="mt-1 block">{categoryLabels[project.category]}</strong></div></div><div className="mt-8 flex flex-wrap gap-2">{project.tools.map((tool) => <span className="meta-chip" key={tool}>{tool}</span>)}</div><Link href="/#contact" className="button button-dark mt-10 inline-block">Parler de ce projet ↗</Link></div></article></div></main>;
}
