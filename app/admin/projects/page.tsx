import { ConfirmDeleteForm } from '@/components/ConfirmDeleteForm';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { type Project } from '@/lib/projects';
import { deleteProject, saveProject } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const supabase = createSupabaseServerClient();
  const { data: projects } = await supabase.from('projects').select('*').order('sort_order', { ascending: true });

  return <main className="space-y-10">
    <section><span className="eyebrow">05 · Projets</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Portfolio</h1><p className="mt-3 max-w-2xl text-muted">Ajoute, modifie et publie les projets visibles dans la galerie publique.</p></section>
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <ProjectForm />
      <div className="space-y-4">{(projects as Project[] | null ?? []).map((project) => <ProjectCard key={project.id} project={project} />)}{!projects?.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucun projet enregistré.</p>}</div>
    </div>
  </main>;
}

function ProjectForm({ project }: { project?: Project }) {
  return <form action={saveProject} className="rounded-[22px] bg-white p-6"><h2 className="font-display text-2xl font-semibold">{project ? 'Modifier le projet' : 'Nouveau projet'}</h2>{project?.id && <input type="hidden" name="id" value={project.id} />}<ProjectField name="slug" label="Slug" value={project?.slug} required /><ProjectField name="title" label="Titre" value={project?.title} required /><ProjectField name="label" label="Badge" value={project?.label} /><ProjectField name="client_name" label="Client" value={project?.client_name ?? ''} /><ProjectField name="image_url" label="Image URL" value={project?.image_url} required /><ProjectField name="alt_text" label="Texte alternatif" value={project?.alt_text} required /><ProjectField name="year" label="Année" value={project?.year} type="number" /><ProjectField name="sort_order" label="Ordre" value={project?.sort_order ?? 0} type="number" /><label className="mt-4 block text-sm">Catégorie<select name="category" defaultValue={project?.category ?? 'creation'} className="mt-1 w-full rounded-lg border border-line p-3"><option value="creation">Création</option><option value="strategie">Stratégie</option><option value="community">Community</option></select></label><label className="mt-4 block text-sm">Description<textarea name="description" required defaultValue={project?.description ?? ''} className="mt-1 min-h-24 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Outils <span className="text-muted">(séparés par des virgules)</span><input name="tools" defaultValue={project?.tools.join(', ') ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><div className="mt-4 flex flex-wrap gap-5 text-sm"><label className="flex gap-2"><input type="checkbox" name="published" defaultChecked={project?.published ?? true} /> Publié</label><label className="flex gap-2"><input type="checkbox" name="featured" defaultChecked={project?.featured ?? false} /> Mis en avant</label></div><button className="button button-dark mt-6 w-full" type="submit">{project ? 'Enregistrer les modifications' : 'Créer le projet'}</button></form>;
}

function ProjectCard({ project }: { project: Project }) {
  return <article className="rounded-[22px] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{project.category} · {project.published ? 'Publié' : 'Brouillon'}</span><h2 className="mt-1 font-display text-2xl font-semibold">{project.title}</h2><p className="mt-2 text-muted">{project.description}</p></div><ConfirmDeleteForm action={deleteProject} id={project.id} /></div><details className="mt-5 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-semibold">Modifier ce projet</summary><div className="mt-4"><ProjectForm project={project} /></div></details><a className="mt-4 inline-block text-sm underline" href={`/projects/${project.slug}`} target="_blank" rel="noreferrer">Voir le projet ↗</a></article>;
}

function ProjectField({ name, label, value, type = 'text', required = false }: { name: string; label: string; value?: string | number | null; type?: string; required?: boolean }) {
  return <label className="mt-4 block text-sm">{label}<input name={name} type={type} required={required} defaultValue={value ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label>;
}
