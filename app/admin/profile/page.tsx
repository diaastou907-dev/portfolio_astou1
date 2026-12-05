import { getAdminContent, type Profile } from '@/lib/content';
import { saveProfile } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  const { profile } = await getAdminContent();

  return <main className="space-y-10">
    <section>
      <span className="eyebrow">02 · Profil et Hero</span>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Profil public</h1>
      <p className="mt-3 max-w-2xl text-muted">Modifie les informations affichées dans le Hero et la section À propos.</p>
    </section>
    <ProfileForm profile={profile} />
  </main>;
}

function ProfileForm({ profile }: { profile: Profile }) {
  return <form action={saveProfile} encType="multipart/form-data" className="rounded-[22px] bg-white p-6">
    <div className="grid gap-6 md:grid-cols-2">
      <TextField name="full_name" label="Nom complet" value={profile.full_name} required />
      <TextField name="role" label="Rôle" value={profile.role} required />
      <TextField name="hero_title" label="Titre Hero (utiliser une nouvelle ligne pour le retour visuel)" value={profile.hero_title} required textarea />
      <TextField name="hero_description" label="Description Hero" value={profile.hero_description} required textarea />
      <TextField name="about_title" label="Titre À propos" value={profile.about_title} required textarea />
      <TextField name="about_description" label="Présentation" value={profile.about_description} required textarea />
      <TextField name="full_name_en" label="Nom complet (anglais)" value={profile.full_name_en} />
      <TextField name="role_en" label="Rôle (anglais)" value={profile.role_en} />
      <TextField name="hero_title_en" label="Titre Hero (anglais)" value={profile.hero_title_en} textarea />
      <TextField name="hero_description_en" label="Description Hero (anglais)" value={profile.hero_description_en} textarea />
      <TextField name="about_title_en" label="Titre À propos (anglais)" value={profile.about_title_en} textarea />
      <TextField name="about_intro_en" label="Introduction À propos (anglais)" value={profile.about_intro_en} textarea />
      <TextField name="about_description_en" label="Présentation (anglais)" value={profile.about_description_en} textarea />
      <TextField name="portrait_url" label="URL ou chemin du portrait" value={profile.portrait_url} />
      <label className="block text-sm">Nouveau portrait<input name="portrait_file" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full rounded-lg border border-line p-3" /><span className="mt-2 block text-xs text-muted">JPG, PNG ou WebP · 5 Mo maximum</span></label>
      <TextField name="cv_url" label="URL ou chemin du CV" value={profile.cv_url} />
      <TextField name="email" label="Email public" value={profile.email} type="email" />
      <TextField name="whatsapp_url" label="Lien WhatsApp" value={profile.whatsapp_url} type="url" />
      <label className="block text-sm">Badge de disponibilité<select name="availability_badge" defaultValue={profile.availability_badge} className="mt-1 w-full rounded-lg border border-line p-3"><option value="en_poste">En poste</option><option value="en_stage">En stage</option><option value="disponible">Disponible</option><option value="freelance">Disponible en freelance</option></select></label>
    </div>
    <button className="button button-dark mt-6" type="submit">Enregistrer le profil</button>
  </form>;
}

function TextField({ name, label, value, type = 'text', required = false, textarea = false }: { name: string; label: string; value?: string | null; type?: string; required?: boolean; textarea?: boolean }) {
  return <label className="mt-4 block text-sm">{label}{textarea ? <textarea name={name} required={required} defaultValue={value ?? ''} className="mt-1 min-h-24 w-full rounded-lg border border-line p-3" /> : <input name={name} type={type} required={required} defaultValue={value ?? ''} className="mt-1 w-full rounded-lg border border-line p-3" />}</label>;
}
