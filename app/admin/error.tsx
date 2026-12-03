'use client';

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="rounded-[22px] border border-red-200 bg-white p-8" role="alert"><span className="eyebrow text-red-700">Erreur</span><h1 className="mt-3 font-display text-4xl font-semibold">L’espace Admin est momentanément indisponible.</h1><p className="mt-4 text-muted">Vérifiez la connexion Supabase puis réessayez.</p><button type="button" onClick={() => reset()} className="button button-dark mt-8">Réessayer</button></main>;
}
