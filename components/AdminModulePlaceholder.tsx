type AdminModulePlaceholderProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function AdminModulePlaceholder({ eyebrow, title, description }: AdminModulePlaceholderProps) {
  return <main className="min-h-[420px] rounded-[22px] bg-white p-8"><span className="eyebrow">{eyebrow}</span><h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">{title}</h1><p className="mt-4 max-w-2xl text-muted">{description}</p><div className="mt-10 rounded-[18px] border border-dashed border-line bg-soft p-6"><h2 className="font-display text-xl font-semibold">Aucun contenu à afficher</h2><p className="mt-2 text-sm text-muted">La structure de ce module est prête. Son formulaire et sa gestion seront ajoutés dans une étape dédiée.</p></div></main>;
}
