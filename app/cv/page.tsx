import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Voir mon CV · Astou Dia',
  description: 'Consultez le CV professionnel d’Astou Dia.'
};

export default function CvPage() {
  return (
    <main className="min-h-screen bg-soft px-6 py-10">
      <div className="mx-auto w-[min(100%,980px)]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <a className="font-display text-lg font-bold tracking-tight" href="/">ASTOU<span className="text-gold">.</span>DIA</a>
          <div className="flex flex-wrap gap-3">
            <a className="button border border-line bg-white" href="/">Retour au portfolio</a>
            <a className="button button-dark" href="/media/CV_Astou_DIA.pdf" download>Télécharger le CV ↓</a>
          </div>
        </div>
        <section className="overflow-hidden rounded-[22px] border border-line bg-white shadow-xl" aria-label="Lecteur du CV">
          <iframe
            className="h-[calc(100vh-150px)] min-h-[680px] w-full"
            src="/media/CV_Astou_DIA.pdf#view=FitH"
            title="CV d’Astou Dia"
          />
        </section>
      </div>
    </main>
  );
}
