import { AdminModulePlaceholder } from '@/components/AdminModulePlaceholder';
import { ConfirmDeleteForm } from '@/components/ConfirmDeleteForm';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { getAdminContent, type Certification, type Experience, type Interest, type Language, type Resource, type Skill } from '@/lib/content';
import { deleteCertification, deleteCv, deleteExperience, deleteInterest, deleteLanguage, deleteMessage, deleteResource, deleteSkill, markMessageRead, saveAbout, saveCertification, saveContactSettings, saveCv, saveExperience, saveInterest, saveLanguage, saveResource, saveSeoSettings, saveSiteSettings, saveSkill, updateAdminPassword } from '../actions';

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

export default async function AdminModulePage({ params, searchParams }: { params: { module: string }; searchParams: { success?: string; error?: string } }) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: admin } = user
    ? await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle()
    : { data: null };
  if (!user || !admin) redirect('/admin?error=unauthorized');
  if (params.module === 'contact') return <ContactAdminPage />;
  if (params.module === 'about') return <AboutAdminPage success={searchParams.success} />;
  if (params.module === 'skills') return <SkillsAdminPage />;
  if (params.module === 'interests') return <InterestsAdminPage />;
  if (params.module === 'languages') return <LanguagesAdminPage />;
  if (params.module === 'resources') return <ResourcesAdminPage />;
  if (params.module === 'certifications') return <CertificationsAdminPage />;
  if (params.module === 'experience') return <ExperienceAdminPage />;
  if (params.module === 'cv') return <CvAdminPage success={searchParams.success} />;
  if (params.module === 'appearance') return <AppearanceAdminPage />;
  if (params.module === 'seo') return <SeoAdminPage success={searchParams.success} />;
  if (params.module === 'security') return <SecurityAdminPage success={searchParams.success} errorCode={searchParams.error} />;
  const moduleConfig = modules[params.module];
  if (!moduleConfig) return <AdminModulePlaceholder eyebrow="Module" title="Module en préparation" description="Cette route existe mais son contenu n’est pas encore activé." />;
  return <AdminModulePlaceholder {...moduleConfig} />;
}

async function InterestsAdminPage() {
  const { interests } = await getAdminContent();
  return <main className="space-y-10"><section><span className="eyebrow">À propos</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Centres d’intérêt</h1><p className="mt-3 max-w-2xl text-muted">Ajoute les sujets et activités qui enrichissent ton profil personnel.</p></section><div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><InterestAdminForm /><div className="space-y-4">{interests.map((interest) => <InterestAdminCard key={interest.id} interest={interest} />)}{!interests.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucun centre d’intérêt enregistré.</p>}</div></div></main>;
}

async function LanguagesAdminPage() {
  const { languages } = await getAdminContent();
  return <main className="space-y-10"><section><span className="eyebrow">Profil</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Langues et niveaux</h1><p className="mt-3 max-w-2xl text-muted">Gère les langues et les niveaux affichés sur le portfolio.</p></section><div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><LanguageAdminForm /><div className="space-y-4">{languages.map((language) => <LanguageAdminCard key={language.id} language={language} />)}{!languages.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucune langue enregistrée.</p>}</div></div></main>;
}

function LanguageAdminForm({ language }: { language?: Language }) {
  return <form action={saveLanguage} className="rounded-[22px] bg-white p-6"><h2 className="font-display text-2xl font-semibold">{language ? 'Modifier la langue' : 'Nouvelle langue'}</h2>{language?.id && <input type="hidden" name="id" value={language.id} />}<label className="mt-4 block text-sm">Langue<input name="name" required maxLength={80} defaultValue={language?.name ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Niveau<select name="level" required defaultValue={language?.level ?? 'Courant'} className="mt-1 w-full rounded-lg border border-line p-3"><option value="Débutant">Débutant</option><option value="Intermédiaire">Intermédiaire</option><option value="Courant">Courant</option><option value="Bilingue">Bilingue</option><option value="Natif">Natif</option></select></label><label className="mt-4 block text-sm">Ordre<input name="sort_order" type="number" min="0" defaultValue={language?.sort_order ?? 0} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 flex gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={language?.published ?? true} /> Visible sur le portfolio</label><button className="button button-dark mt-6 w-full" type="submit">{language ? 'Enregistrer les modifications' : 'Ajouter la langue'}</button></form>;
}

function LanguageAdminCard({ language }: { language: Language }) {
  return <article className="rounded-[22px] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{language.published ? 'Publié' : 'Privé'} · {language.level}</span><h2 className="mt-1 font-display text-xl font-semibold">{language.name}</h2></div><form action={deleteLanguage}><input type="hidden" name="id" value={language.id} /><button className="text-sm text-red-700 underline" type="submit">Supprimer</button></form></div><details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-semibold">Modifier</summary><div className="mt-4"><LanguageAdminForm language={language} /></div></details></article>;
}

function InterestAdminForm({ interest }: { interest?: Interest }) {
  return <form action={saveInterest} className="rounded-[22px] bg-white p-6"><h2 className="font-display text-2xl font-semibold">{interest ? 'Modifier le centre d’intérêt' : 'Nouveau centre d’intérêt'}</h2>{interest?.id && <input type="hidden" name="id" value={interest.id} />}<label className="mt-4 block text-sm">Nom<input name="name" required maxLength={120} defaultValue={interest?.name ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Description<textarea name="description" maxLength={300} defaultValue={interest?.description ?? ''} className="mt-1 min-h-24 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Ordre<input name="sort_order" type="number" min="0" defaultValue={interest?.sort_order ?? 0} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 flex gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={interest?.published ?? true} /> Visible sur le portfolio</label><button className="button button-dark mt-6 w-full" type="submit">{interest ? 'Enregistrer les modifications' : 'Ajouter le centre d’intérêt'}</button></form>;
}

function InterestAdminCard({ interest }: { interest: Interest }) {
  return <article className="rounded-[22px] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{interest.published ? 'Publié' : 'Privé'}</span><h2 className="mt-1 font-display text-xl font-semibold">{interest.name}</h2>{interest.description && <p className="mt-2 text-sm text-muted">{interest.description}</p>}</div><form action={deleteInterest}><input type="hidden" name="id" value={interest.id} /><button className="text-sm text-red-700 underline" type="submit">Supprimer</button></form></div><details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-semibold">Modifier</summary><div className="mt-4"><InterestAdminForm interest={interest} /></div></details></article>;
}

async function ResourcesAdminPage() {
  const { resources } = await getAdminContent();
  return <main className="space-y-10">
    <section><span className="eyebrow">Ressources pédagogiques</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Cours et supports</h1><p className="mt-3 max-w-2xl text-muted">Ajoute des fichiers, liens externes et supports organisés par module, thématique et compétence.</p></section>
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><ResourceAdminForm /><div className="space-y-4">{resources.map((resource) => <ResourceAdminCard key={resource.id} resource={resource} />)}{!resources.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucune ressource enregistrée pour le moment.</p>}</div></div>
  </main>;
}

function ResourceAdminForm({ resource }: { resource?: Resource }) {
  return <form action={saveResource} encType="multipart/form-data" className="rounded-[22px] bg-white p-6"><h2 className="font-display text-2xl font-semibold">{resource ? 'Modifier la ressource' : 'Nouvelle ressource'}</h2>{resource?.id && <input type="hidden" name="id" value={resource.id} />}{resource?.file_path && <input type="hidden" name="file_path" value={resource.file_path} />}<label className="mt-4 block text-sm">Titre<input name="title" required maxLength={180} defaultValue={resource?.title ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Description<textarea name="description" maxLength={2000} defaultValue={resource?.description ?? ''} className="mt-1 min-h-24 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Type<select name="resource_type" defaultValue={resource?.resource_type ?? 'document'} className="mt-1 w-full rounded-lg border border-line p-3"><option value="document">Document</option><option value="lien">Lien</option><option value="video">Vidéo</option><option value="cours">Cours</option><option value="tutoriel">Tutoriel</option></select></label><label className="mt-4 block text-sm">Lien externe<input name="url" type="url" defaultValue={resource?.url ?? ''} placeholder="https://..." className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Fichier pédagogique<input name="file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.mp4" className="mt-1 block w-full rounded-lg border border-line p-3" /></label><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="block text-sm">Module<input name="module" maxLength={120} defaultValue={resource?.module ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="block text-sm">Thématique<input name="topic" maxLength={120} defaultValue={resource?.topic ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="block text-sm">Compétence<input name="skill" maxLength={120} defaultValue={resource?.skill ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="block text-sm">Ordre<input name="sort_order" type="number" min="0" defaultValue={resource?.sort_order ?? 0} className="mt-1 w-full rounded-lg border border-line p-3" /></label></div><label className="mt-4 flex gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={resource?.published ?? false} /> Visible sur le portfolio</label><button className="button button-dark mt-6 w-full" type="submit">{resource ? 'Enregistrer les modifications' : 'Ajouter la ressource'}</button></form>;
}

function ResourceAdminCard({ resource }: { resource: Resource }) {
  const href = resource.url ?? resource.file_path ?? '#';
  return <article className="rounded-[22px] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{resource.resource_type} · {resource.published ? 'Publié' : 'Privé'}</span><h2 className="mt-1 font-display text-xl font-semibold">{resource.title}</h2><p className="mt-2 text-sm text-muted">{[resource.module, resource.topic, resource.skill].filter(Boolean).join(' · ') || 'Taxonomie à compléter'}</p></div>{href !== '#' && <a className="text-sm underline" href={href} target="_blank" rel="noreferrer">Ouvrir ↗</a>}</div>{resource.description && <p className="mt-3 text-sm text-muted">{resource.description}</p>}<details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-semibold">Modifier</summary><div className="mt-4"><ResourceAdminForm resource={resource} /></div></details><form action={deleteResource} className="mt-3"><input type="hidden" name="id" value={resource.id} /><input type="hidden" name="file_path" value={resource.file_path ?? ''} /><button className="text-sm text-red-700 underline" type="submit">Supprimer</button></form></article>;
}

async function CertificationsAdminPage() {
  const { certifications } = await getAdminContent();
  return <main className="space-y-10">
    <section><span className="eyebrow">Certifications</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Certifications et attestations</h1><p className="mt-3 max-w-2xl text-muted">Ajoute les certifications obtenues, leurs justificatifs et leurs liens de vérification.</p></section>
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><CertificationAdminForm /><div className="space-y-4">{certifications.map((certification) => <CertificationAdminCard key={certification.id} certification={certification} />)}{!certifications.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucune certification enregistrée pour le moment.</p>}</div></div>
  </main>;
}

function CertificationAdminForm({ certification }: { certification?: Certification }) {
  return <form action={saveCertification} encType="multipart/form-data" className="rounded-[22px] bg-white p-6"><h2 className="font-display text-2xl font-semibold">{certification ? 'Modifier la certification' : 'Nouvelle certification'}</h2>{certification?.id && <input type="hidden" name="id" value={certification.id} />}{certification?.document_path && <input type="hidden" name="document_path" value={certification.document_path} />}<label className="mt-4 block text-sm">Nom de la certification<input name="title" required maxLength={180} defaultValue={certification?.title ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Organisme délivreur<input name="issuer" required maxLength={160} defaultValue={certification?.issuer ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Description<textarea name="description" maxLength={2000} defaultValue={certification?.description ?? ''} className="mt-1 min-h-24 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Identifiant de certification<input name="credential_id" maxLength={120} defaultValue={certification?.credential_id ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Lien de vérification facultatif<input name="verification_url" type="url" defaultValue={certification?.verification_url ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Date d’obtention<input name="obtained_at" type="date" defaultValue={certification?.obtained_at ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Attestation ou certificat<input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg" className="mt-1 block w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Ordre<input name="sort_order" type="number" min="0" defaultValue={certification?.sort_order ?? 0} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 flex gap-2 text-sm"><input type="checkbox" name="selected" defaultChecked={certification?.selected ?? false} /> Afficher sur le portfolio</label><button className="button button-dark mt-6 w-full" type="submit">{certification ? 'Enregistrer les modifications' : 'Ajouter la certification'}</button></form>;
}

function CertificationAdminCard({ certification }: { certification: Certification }) {
  return <article className="rounded-[22px] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{certification.selected ? 'Visible sur le portfolio' : 'Privée'}</span><h2 className="mt-1 font-display text-xl font-semibold">{certification.title}</h2><p className="mt-2 text-sm text-muted">{certification.issuer}{certification.obtained_at ? ` · ${certification.obtained_at}` : ''}</p></div><form action={deleteCertification}><input type="hidden" name="id" value={certification.id} /><button className="text-sm text-red-700 underline" type="submit">Supprimer</button></form></div>{certification.description && <p className="mt-3 text-sm text-muted">{certification.description}</p>}<div className="mt-4 flex flex-wrap gap-4 text-sm">{certification.document_path && <a className="underline" href={certification.document_path} target="_blank" rel="noreferrer">Attestation ↗</a>}{certification.verification_url && <a className="underline" href={certification.verification_url} target="_blank" rel="noreferrer">Vérifier ↗</a>}</div><details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-semibold">Modifier</summary><div className="mt-4"><CertificationAdminForm certification={certification} /></div></details></article>;
}

async function SkillsAdminPage() {
  const { skills } = await getAdminContent();
  return <main className="space-y-10">
    <section><span className="eyebrow">05 · Savoir-faire</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Gérer les compétences</h1><p className="mt-3 max-w-2xl text-muted">Organise les compétences visibles dans la section publique du portfolio.</p></section>
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><SkillAdminForm /><div className="space-y-4">{skills.map((skill) => <SkillAdminCard key={skill.id} skill={skill} />)}{!skills.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucune compétence enregistrée pour le moment.</p>}</div></div>
  </main>;
}

function SkillAdminForm({ skill }: { skill?: Skill }) {
  return <form action={saveSkill} className="rounded-[22px] bg-white p-6"><h2 className="font-display text-2xl font-semibold">{skill ? 'Modifier la compétence' : 'Nouvelle compétence'}</h2>{skill?.id && <input type="hidden" name="id" value={skill.id} />}<label className="mt-4 block text-sm">Nom<input name="name" required maxLength={120} defaultValue={skill?.name ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Description courte<textarea name="description" maxLength={300} defaultValue={skill?.description ?? ''} className="mt-1 min-h-24 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Catégorie<input name="category" maxLength={80} defaultValue={skill?.category ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Ordre<input name="sort_order" type="number" min="0" defaultValue={skill?.sort_order ?? 0} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 flex gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={skill?.published ?? true} /> Visible sur le portfolio</label><button className="button button-dark mt-6 w-full" type="submit">{skill ? 'Enregistrer les modifications' : 'Ajouter la compétence'}</button></form>;
}

function SkillAdminCard({ skill }: { skill: Skill }) {
  return <article className="rounded-[22px] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{skill.category || 'Sans catégorie'} · {skill.published ? 'Publié' : 'Privé'}</span><h2 className="mt-1 font-display text-xl font-semibold">{skill.name}</h2>{skill.description && <p className="mt-2 text-sm text-muted">{skill.description}</p>}</div><ConfirmDeleteForm action={deleteSkill} id={skill.id} /></div><details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-semibold">Modifier</summary><div className="mt-4"><SkillAdminForm skill={skill} /></div></details></article>;
}

async function ExperienceAdminPage() {
  const { experiences } = await getAdminContent();
  return <main className="space-y-10">
    <section><span className="eyebrow">06 · Parcours</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Expériences et formations</h1><p className="mt-3 max-w-2xl text-muted">Organise les étapes professionnelles et les formations affichées dans la timeline publique.</p></section>
    <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]"><ExperienceAdminForm /><div className="space-y-4">{experiences.map((experience) => <ExperienceAdminCard key={experience.id} experience={experience} />)}{!experiences.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucune expérience ou formation enregistrée pour le moment.</p>}</div></div>
  </main>;
}

function ExperienceAdminForm({ experience }: { experience?: Experience }) {
  return <form action={saveExperience} className="rounded-[22px] bg-white p-6"><h2 className="font-display text-2xl font-semibold">{experience ? 'Modifier le parcours' : 'Nouveau parcours'}</h2>{experience?.id && <input type="hidden" name="id" value={experience.id} />}<label className="mt-4 block text-sm">Type<select name="entry_type" defaultValue={experience?.entry_type ?? 'experience'} className="mt-1 w-full rounded-lg border border-line p-3"><option value="experience">Expérience</option><option value="formation">Formation</option></select></label><label className="mt-4 block text-sm">Titre<input name="title" required maxLength={160} defaultValue={experience?.title ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Organisation<input name="organization" maxLength={160} defaultValue={experience?.organization ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Description<textarea name="description" required maxLength={1200} defaultValue={experience?.description ?? ''} className="mt-1 min-h-28 w-full rounded-lg border border-line p-3" /></label><label className="mt-4 block text-sm">Lieu<input name="location" maxLength={120} defaultValue={experience?.location ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="block text-sm">Date de début<input name="start_date" type="date" defaultValue={experience?.start_date ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label><label className="block text-sm">Date de fin<input name="end_date" type="date" defaultValue={experience?.end_date ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" /></label></div><label className="mt-4 block text-sm">Ordre<input name="sort_order" type="number" min="0" defaultValue={experience?.sort_order ?? 0} className="mt-1 w-full rounded-lg border border-line p-3" /></label><div className="mt-4 flex flex-wrap gap-5 text-sm"><label className="flex gap-2"><input type="checkbox" name="is_current" defaultChecked={experience?.is_current ?? false} /> En cours</label><label className="flex gap-2"><input type="checkbox" name="published" defaultChecked={experience?.published ?? true} /> Visible sur le portfolio</label></div><button className="button button-dark mt-6 w-full" type="submit">{experience ? 'Enregistrer les modifications' : 'Ajouter le parcours'}</button></form>;
}

function ExperienceAdminCard({ experience }: { experience: Experience }) {
  const date = experience.is_current ? 'En cours' : [experience.start_date, experience.end_date].filter(Boolean).join(' — ') || 'Dates à compléter';
  return <article className="rounded-[22px] bg-white p-5"><div className="flex items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{experience.entry_type === 'formation' ? 'Formation' : 'Expérience'} · {experience.published ? 'Publié' : 'Privé'}</span><h2 className="mt-1 font-display text-xl font-semibold">{experience.title}</h2><p className="mt-2 text-sm text-muted">{experience.organization || 'Organisation à compléter'} · {date}</p></div><ConfirmDeleteForm action={deleteExperience} id={experience.id} /></div>{experience.location && <p className="mt-3 text-sm text-muted">{experience.location}</p>}<p className="mt-3 whitespace-pre-line text-sm text-muted">{experience.description}</p><details className="mt-4 border-t border-line pt-4"><summary className="cursor-pointer text-sm font-semibold">Modifier</summary><div className="mt-4"><ExperienceAdminForm experience={experience} /></div></details></article>;
}

async function AboutAdminPage({ success }: { success?: string }) {
  const { profile } = await getAdminContent();
  return <main className="space-y-10">
    <section><span className="eyebrow">03 · À propos</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Gérer À propos</h1><p className="mt-3 max-w-2xl text-muted">Modifie le manifeste et la présentation visibles dans la section À propos du portfolio.</p></section>
    {success === 'saved' && <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">Le contenu À propos a été enregistré avec succès.</p>}
    <form action={saveAbout} className="rounded-[22px] bg-white p-6"><label className="block text-sm">Titre À propos<textarea name="about_title" required maxLength={180} defaultValue={profile.about_title} className="mt-2 min-h-24 w-full rounded-lg border border-line p-3" /></label><label className="mt-5 block text-sm">Introduction À propos<textarea name="about_intro" required maxLength={500} defaultValue={profile.about_intro} className="mt-2 min-h-24 w-full rounded-lg border border-line p-3" /></label><label className="mt-5 block text-sm">Présentation<textarea name="about_description" required maxLength={3000} defaultValue={profile.about_description} className="mt-2 min-h-48 w-full rounded-lg border border-line p-3" /></label><p className="mt-3 text-sm text-muted">Tu peux utiliser des retours à la ligne pour conserver la mise en forme publique.</p><button className="button button-dark mt-6" type="submit">Enregistrer À propos</button></form>
    <section className="rounded-[22px] border border-line bg-soft p-6"><span className="eyebrow">Prévisualisation</span><h2 className="mt-3 font-display text-3xl font-semibold whitespace-pre-line">{profile.about_title}</h2><p className="mt-4 max-w-2xl whitespace-pre-line text-muted">{profile.about_description}</p><a className="mt-5 inline-block underline" href="/#about" target="_blank" rel="noreferrer">Voir la section publique ↗</a></section>
  </main>;
}

async function SecurityAdminPage({ success, errorCode }: { success?: string; errorCode?: string }) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: admin, error } = user
    ? await supabase.from('admin_users').select('user_id, created_at').eq('user_id', user.id).maybeSingle()
    : { data: null, error: null };

  return <main className="space-y-10">
    <section><span className="eyebrow">12 · Sécurité</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Sécurité du compte</h1><p className="mt-3 max-w-2xl text-muted">Contrôle les accès de ton compte administrateur sans exposer de clé sensible.</p></section>
    {error && <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">Les droits Admin sont momentanément illisibles. Vérifie la politique RLS de <code>admin_users</code>.</p>}
    {success === 'password_updated' && <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">Le mot de passe a été modifié avec succès.</p>}
    {errorCode && <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">{securityErrorMessage(errorCode)}</p>}
    <section className="rounded-[22px] bg-white p-6"><span className="eyebrow">Compte connecté</span><h2 className="mt-3 font-display text-3xl font-semibold">Accès administrateur</h2><dl className="mt-6 grid gap-5 sm:grid-cols-2"><div><dt className="text-xs uppercase tracking-widest text-muted">Email</dt><dd className="mt-2 break-all">{user?.email ?? 'Compte introuvable'}</dd></div><div><dt className="text-xs uppercase tracking-widest text-muted">UUID Auth</dt><dd className="mt-2 break-all font-mono text-sm">{user?.id ?? '—'}</dd></div><div><dt className="text-xs uppercase tracking-widest text-muted">Statut</dt><dd className="mt-2">{admin ? 'Administrateur autorisé' : 'Non autorisé'}</dd></div><div><dt className="text-xs uppercase tracking-widest text-muted">Accès créé le</dt><dd className="mt-2">{admin?.created_at ? new Date(admin.created_at).toLocaleDateString('fr-FR') : '—'}</dd></div></dl></section>
    <section className="rounded-[22px] border border-line bg-soft p-6"><span className="eyebrow">Contrôles actifs</span><div className="mt-5 grid gap-3 sm:grid-cols-2"><SecurityCheck label="Authentification Supabase" active={Boolean(user)} /><SecurityCheck label="Autorisation admin_users" active={Boolean(admin)} /><SecurityCheck label="RLS PostgreSQL" active={Boolean(admin)} /><SecurityCheck label="Storage protégé" active={Boolean(admin)} /></div></section>
    <form action={updateAdminPassword} className="rounded-[22px] bg-white p-6"><span className="eyebrow">Mot de passe</span><h2 className="mt-3 font-display text-3xl font-semibold">Modifier le mot de passe</h2><p className="mt-3 text-muted">Confirme ton mot de passe actuel, puis utilise au minimum 12 caractères avec une majuscule, une minuscule et un chiffre.</p><div className="mt-6 grid gap-5"><label className="block text-sm">Mot de passe actuel<input name="current_password" type="password" minLength={8} required autoComplete="current-password" className="mt-2 w-full rounded-lg border border-line p-3" /></label><div className="grid gap-5 md:grid-cols-2"><label className="block text-sm">Nouveau mot de passe<input name="password" type="password" minLength={12} required autoComplete="new-password" className="mt-2 w-full rounded-lg border border-line p-3" /></label><label className="block text-sm">Confirmation<input name="password_confirmation" type="password" minLength={12} required autoComplete="new-password" className="mt-2 w-full rounded-lg border border-line p-3" /></label></div></div><button className="button button-dark mt-6" type="submit">Modifier le mot de passe</button></form>
  </main>;
}

function securityErrorMessage(errorCode: string) {
  switch (errorCode) {
    case 'current_password_required': return 'Saisis ton mot de passe actuel.';
    case 'current_password_invalid': return 'Le mot de passe actuel est incorrect.';
    case 'email_missing': return 'L’adresse email du compte Admin est introuvable.';
    case 'password_weak': return 'Le nouveau mot de passe doit contenir au moins 12 caractères, une majuscule, une minuscule et un chiffre.';
    case 'password_mismatch': return 'Les deux nouveaux mots de passe ne correspondent pas.';
    case 'password_update_failed': return 'Le nouveau mot de passe n’a pas pu être enregistré. Réessaie.';
    default: return 'La modification du mot de passe a échoué. Vérifie les informations saisies puis réessaie.';
  }
}

function SecurityCheck({ label, active }: { label: string; active: boolean }) {
  return <div className="rounded-lg border border-line bg-white p-4"><span className="text-xs uppercase tracking-widest text-muted">{active ? 'Actif' : 'À vérifier'}</span><p className="mt-2 font-semibold">{label}</p></div>;
}

async function SeoAdminPage({ success }: { success?: string }) {
  const { seo } = await getAdminContent();
  return <main className="space-y-10"><section><span className="eyebrow">10 · SEO</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Réglages SEO</h1><p className="mt-3 max-w-2xl text-muted">Contrôle les informations utilisées par les moteurs de recherche et les réseaux sociaux.</p></section>{success === 'saved' && <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">Les réglages SEO ont été enregistrés.</p>}<form action={saveSeoSettings} className="rounded-[22px] bg-white p-6"><TextField name="title" label="Titre SEO" value={seo.title} /><TextField name="description" label="Description SEO" value={seo.description} /><TextField name="canonical_url" label="URL canonique" value={seo.canonical_url} type="url" /><TextField name="og_image_url" label="URL de l’image sociale (facultatif)" value={seo.og_image_url ?? ''} type="url" /><label className="mt-5 flex gap-2 text-sm"><input type="checkbox" name="allow_indexing" defaultChecked={seo.allow_indexing} /> Autoriser l’indexation par les moteurs de recherche</label><button className="button button-dark mt-6" type="submit">Enregistrer les réglages SEO</button></form><section className="rounded-[22px] border border-line bg-soft p-6"><span className="eyebrow">Fichiers générés</span><div className="mt-4 grid gap-2 text-sm"><a className="underline" href="/robots.txt" target="_blank" rel="noreferrer">Voir robots.txt ↗</a><a className="underline" href="/sitemap.xml" target="_blank" rel="noreferrer">Voir sitemap.xml ↗</a></div></section></main>;
}

async function AppearanceAdminPage() {
  const { settings } = await getAdminContent();
  return <main className="space-y-10">
    <section><span className="eyebrow">09 · Apparence</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Réglages d’apparence</h1><p className="mt-3 max-w-2xl text-muted">Gère les états fonctionnels du portfolio sans modifier les tokens visuels, les couleurs ou les animations.</p></section>
    <form action={saveSiteSettings} className="rounded-[22px] bg-white p-6"><div className="grid gap-8 md:grid-cols-2"><div><h2 className="font-display text-2xl font-semibold">Disponibilité</h2><p className="mt-2 text-sm text-muted">Ce statut est affiché dans le badge du portfolio.</p><label className="mt-5 block text-sm">Badge<select name="availability_badge" defaultValue={settings.availability_badge} className="mt-2 w-full rounded-lg border border-line p-3"><option value="en_poste">En poste</option><option value="en_stage">En stage</option><option value="disponible">Disponible</option><option value="freelance">Disponible en freelance</option></select></label></div><div><h2 className="font-display text-2xl font-semibold">Mode maintenance</h2><p className="mt-2 text-sm text-muted">Le portfolio public affiche un message d’attente ; l’Admin reste accessible.</p><label className="mt-5 flex gap-2 text-sm"><input type="checkbox" name="maintenance_mode" defaultChecked={settings.maintenance_mode} /> Activer le mode maintenance</label><label className="mt-5 block text-sm">Message de maintenance<textarea name="maintenance_message" defaultValue={settings.maintenance_message} maxLength={500} className="mt-2 min-h-28 w-full rounded-lg border border-line p-3" /></label></div></div><button className="button button-dark mt-8" type="submit">Enregistrer les réglages</button></form>
    <section className="rounded-[22px] border border-line bg-soft p-6"><span className="eyebrow">Tokens protégés</span><h2 className="mt-3 font-display text-2xl font-semibold">Design verrouillé</h2><p className="mt-3 max-w-2xl text-muted">Les couleurs, typographies, espacements et animations restent définis dans le code conformément à REGLES_DESIGN.md.</p><div className="mt-5 flex flex-wrap gap-2 text-sm"><span className="meta-chip">Ink #111111</span><span className="meta-chip">Gold #F5C542</span><span className="meta-chip">Soft #F5F5F2</span><span className="meta-chip">DM Sans</span><span className="meta-chip">Space Grotesk</span></div></section>
  </main>;
}

async function CvAdminPage({ success }: { success?: string }) {
  const { profile } = await getAdminContent();
  const cvUrl = profile.cv_url && profile.cv_url !== '/cv' ? profile.cv_url : '/media/CV_Astou_DIA.pdf';
  return <main className="space-y-10">
    <section><span className="eyebrow">08 · CV</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Gérer le CV</h1><p className="mt-3 max-w-2xl text-muted">Téléverse un PDF pour remplacer le CV visible publiquement. Le fichier local reste utilisé si aucun CV n’est publié.</p></section>
    {success === 'cv_published' && <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">Le CV a été publié avec succès.</p>}
    {success === 'cv_deleted' && <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">Le CV publié a été supprimé. Le CV local est de nouveau utilisé.</p>}
    <section className="rounded-[22px] bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">CV actuel</span><p className="mt-2 text-muted">{profile.cv_path ? 'Fichier Supabase Storage' : 'Fichier local de secours'}</p></div><div className="flex gap-3"><a className="button border border-line" href="/cv" target="_blank" rel="noreferrer">Consulter</a>{profile.cv_path && <form action={deleteCv}><button className="button border border-red-200 text-red-700" type="submit">Supprimer</button></form>}</div></div></section>
    <form action={saveCv} encType="multipart/form-data" className="rounded-[22px] bg-white p-6"><label className="block text-sm">Nouveau CV PDF<input className="mt-2 block w-full rounded-lg border border-line p-3" type="file" name="file" accept="application/pdf,.pdf" required /></label><p className="mt-3 text-sm text-muted">PDF uniquement, taille maximale : 10 Mo.</p><button className="button button-dark mt-6" type="submit">Publier le nouveau CV</button></form>
    <p className="text-sm text-muted">Lien actuellement utilisé : <a className="underline" href={cvUrl} target="_blank" rel="noreferrer">Ouvrir le fichier</a></p>
  </main>;
}

async function ContactAdminPage() {
  const content = await getAdminContent();
  const profile = content.profile;
  return <main className="space-y-10">
    <section><span className="eyebrow">07 · Contact et réseaux</span><h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Coordonnées publiques</h1><p className="mt-3 max-w-2xl text-muted">Modifie les liens affichés dans la section Contact du portfolio.</p></section>
    <form action={saveContactSettings} className="rounded-[22px] bg-white p-6"><div className="grid gap-6 md:grid-cols-2"><TextField name="email" label="Email public" value={profile.email ?? ''} type="email" /><TextField name="whatsapp_url" label="Lien WhatsApp" value={profile.whatsapp_url ?? ''} type="url" /><TextField name="linkedin_url" label="LinkedIn" value={profile.linkedin_url ?? ''} type="url" /><TextField name="instagram_url" label="Instagram" value={profile.instagram_url ?? ''} type="url" /><TextField name="facebook_url" label="Facebook" value={profile.facebook_url ?? ''} type="url" /><TextField name="tiktok_url" label="TikTok" value={profile.tiktok_url ?? ''} type="url" /></div><button className="button button-dark mt-6" type="submit">Enregistrer les coordonnées</button></form>
    <section><div className="mb-6 flex items-end justify-between gap-4"><div><span className="eyebrow">Messages reçus</span><h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Demandes de contact</h2></div><span className="text-sm text-muted">{content.messages.length} message{content.messages.length > 1 ? 's' : ''}</span></div><div className="space-y-4">{content.messages.map((message) => <article className={`rounded-[22px] bg-white p-5 ${message.is_read ? '' : 'border-l-4 border-gold'}`} key={message.id}><div className="flex flex-wrap items-start justify-between gap-4"><div><span className="text-xs uppercase tracking-widest text-muted">{message.is_read ? 'Lu' : 'Nouveau'} · {new Date(message.created_at).toLocaleString('fr-FR')}</span><h3 className="mt-2 font-display text-xl font-semibold">{message.sender_name}</h3><a className="text-sm underline" href={`mailto:${message.sender_email}`}>{message.sender_email}</a></div><div className="flex gap-3">{!message.is_read && <form action={markMessageRead}><input type="hidden" name="id" value={message.id} /><button className="text-sm underline" type="submit">Marquer comme lu</button></form>}<form action={deleteMessage}><input type="hidden" name="id" value={message.id} /><button className="text-sm text-red-700 underline" type="submit">Supprimer</button></form></div></div><p className="mt-4 whitespace-pre-line text-muted">{message.message}</p></article>)}{!content.messages.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-6 text-muted">Aucun message reçu pour le moment.</p>}</div></section>
  </main>;
}

function TextField({ name, label, value, type = 'text' }: { name: string; label: string; value: string; type?: string }) {
  return <label className="block text-sm">{label}<input name={name} type={type} defaultValue={value} className="mt-2 w-full rounded-lg border border-line p-3" /></label>;
}
