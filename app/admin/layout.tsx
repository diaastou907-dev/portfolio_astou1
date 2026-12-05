import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { logout } from './actions';

const adminLinks = [
  { href: '/admin', label: 'Vue d’ensemble', icon: '01' },
  { href: '/admin/profile', label: 'Profil et Hero', icon: '02' },
  { href: '/admin/resources', label: 'Ressources pédagogiques', icon: '02R' },
  { href: '/admin/certifications', label: 'Certifications', icon: '02C' },
  { href: '/admin/about', label: 'À propos', icon: '03' },
  { href: '/admin/interests', label: 'Centres d’intérêt', icon: '03+' },
  { href: '/admin/languages', label: 'Langues', icon: '03L' },
  { href: '/admin/skills', label: 'Compétences', icon: '04' },
  { href: '/admin/projects', label: 'Projets', icon: '05' },
  { href: '/admin/experience', label: 'Expériences et formations', icon: '06' },
  { href: '/admin/contact', label: 'Contact et réseaux', icon: '07' },
  { href: '/admin/cv', label: 'CV', icon: '08' },
  { href: '/admin/appearance', label: 'Apparence', icon: '09' },
  { href: '/admin/seo', label: 'SEO', icon: '10' },
  { href: '/admin/messages', label: 'Messages reçus', icon: '11' },
  { href: '/admin/security', label: 'Sécurité', icon: '12' }
];

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: admin } = user
    ? await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle()
    : { data: null };
  if (!user) return <>{children}</>;
  if (!admin) return <AdminAccessDenied />;
  return <div className="min-h-screen bg-soft text-ink"><aside className="border-b border-line bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:overflow-y-auto lg:border-b-0 lg:border-r"><div className="p-6"><Link href="/admin" className="font-display text-lg font-bold tracking-tight">ASTOU<span className="text-gold">.</span>DIA</Link><p className="mt-2 text-xs uppercase tracking-[.16em] text-muted">Administration</p><nav aria-label="Navigation d’administration" className="mt-8 grid gap-1">{adminLinks.map((link) => <Link key={link.href} href={link.href} className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"><span className="font-display text-xs text-muted">{link.icon}</span><span>{link.label}</span></Link>)}</nav><form action={logout} className="mt-8 border-t border-line pt-6"><button type="submit" className="button w-full border border-line bg-white">Se déconnecter</button></form><Link href="/" className="mt-4 block text-center text-sm underline underline-offset-4">Voir le portfolio ↗</Link></div></aside><div className="lg:pl-72"><div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8"><header className="mb-8 rounded-[22px] bg-ink p-6 text-white"><span className="eyebrow text-gray-400">Espace privé</span><h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Tableau de bord</h1><p className="mt-2 max-w-2xl text-sm text-gray-400">Pilotez les contenus du portfolio depuis une navigation claire et sécurisée.</p></header>{children}</div></div></div>;
}

function AdminAccessDenied() {
  return <main className="mx-auto min-h-screen w-full max-w-md px-6 py-24"><span className="eyebrow">Accès refusé</span><h1 className="mt-4 font-display text-5xl font-semibold tracking-tight">Compte non autorisé</h1><p className="mt-4 text-muted">Ce compte ne possède pas les droits nécessaires pour accéder à ce module Admin.</p><form action={logout} className="mt-8"><button className="button border border-line" type="submit">Se déconnecter</button></form></main>;
}
