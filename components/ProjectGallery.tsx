'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Project, ProjectCategory } from '@/lib/projects';
import type { Locale } from '@/lib/content';

const filters: Array<{ key: 'all' | ProjectCategory; label: string }> = [
  { key: 'all', label: 'Tous' },
  { key: 'strategie', label: 'Stratégie' },
  { key: 'creation', label: 'Création' },
  { key: 'community', label: 'Community' }
];

const categoryLabels: Record<ProjectCategory, string> = {
  strategie: 'Stratégie',
  creation: 'Création',
  community: 'Community'
};

export function ProjectGallery({ projects, locale = 'fr' }: { projects: Project[]; locale?: Locale }) {
  const english = locale === 'en';
  const [active, setActive] = useState<'all' | ProjectCategory>('all');
  const [selected, setSelected] = useState<Project | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const visible = useMemo(
    () => active === 'all' ? projects : projects.filter((project) => project.category === active),
    [active, projects]
  );

  const closeModal = useCallback(() => {
    setSelected(null);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    if (!selected) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [closeModal, selected]);

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label={english ? 'Filter projects' : 'Filtrer les projets'}>
        {filters.map((filter) => {
          const count = filter.key === 'all' ? projects.length : projects.filter((project) => project.category === filter.key).length;
          return (
            <button key={filter.key} type="button" role="tab" aria-selected={active === filter.key} onClick={() => setActive(filter.key)} className={`pill ${active === filter.key ? 'pill-active' : ''}`}>
              {(english ? { all: 'All', strategie: 'Strategy', creation: 'Creation', community: 'Community' } : { all: 'Tous', strategie: 'Stratégie', creation: 'Création', community: 'Community' })[filter.key]} <span className="ml-1 opacity-50">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" aria-live="polite">
        {visible.map((project, index) => (
          <article key={project.id} className={`project-card ${index === 0 ? 'lg:col-span-7' : index === 1 ? 'lg:col-span-5' : 'lg:col-span-6'}`}>
            <div className={`project-media ${index === 0 ? 'lg:h-[360px]' : ''}`}>
              <Image src={project.image_url} alt={project.alt_text} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              <span className="tag">{project.label}</span>
            </div>
            <div className="p-6">
              <span className="float-right font-display text-3xl text-line">{String(index + 1).padStart(2, '0')}</span>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-muted">{english ? { strategie: 'Strategy', creation: 'Creation', community: 'Community' }[project.category] : categoryLabels[project.category]}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">{project.title}</h3>
              <p className="mt-3 min-h-14 text-muted">{project.description}</p>
              <div className="mt-5 flex items-center justify-between gap-4 text-sm text-muted">
                <span>{project.client_name ?? (english ? 'Personal project' : 'Projet personnel')} · {project.year ?? '—'}</span>
                <div className="flex items-center gap-3">
                  <Link href={`/projects/${project.slug}`} className="font-semibold text-ink underline underline-offset-4">
                    {english ? 'Full case study ↗' : 'Fiche complète ↗'}
                  </Link>
                  <button
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setSelected(project);
                  }}
                  className="font-semibold text-ink underline underline-offset-4"
                  aria-label={english ? `View project details ${project.title}` : `Voir le détail du projet ${project.title}`}
                >
                  {english ? 'View details ↗' : 'Voir le détail ↗'}
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
        {!visible.length && <p className="rounded-[22px] border border-dashed border-line bg-white p-8 text-muted lg:col-span-12">{english ? 'No project has been published in this category yet.' : 'Aucun projet n’est encore publié dans cette catégorie.'}</p>}
      </div>

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={closeModal}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="project-title" onClick={(event) => event.stopPropagation()}>
            <button ref={closeButtonRef} type="button" className="close-button" onClick={closeModal} aria-label={english ? 'Close project case study' : 'Fermer la fiche projet'}>×</button>
            <div className="project-media h-56 rounded-[14px]">
              <Image src={selected.image_url} alt={selected.alt_text} fill sizes="(max-width: 680px) 100vw, 620px" className="object-cover" />
              <span className="tag">{selected.label}</span>
            </div>
            <span className="eyebrow mt-6">{english ? 'Project case study' : 'Fiche projet'}</span>
            <h3 id="project-title" className="mt-3 font-display text-3xl font-semibold">{selected.title}</h3>
            <p className="mt-4 text-muted">{selected.description}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted">
              <span>{selected.client_name ?? (english ? 'Personal project' : 'Projet personnel')}</span><span>·</span><span>{english ? { strategie: 'Strategy', creation: 'Creation', community: 'Community' }[selected.category] : categoryLabels[selected.category]}</span>
              {selected.year && <><span>·</span><span>{selected.year}</span></>}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">{selected.tools.map((tool) => <span className="meta-chip" key={tool}>{tool}</span>)}</div>
            <a className="button button-dark mt-8" href="#contact" onClick={closeModal}>{english ? 'Talk about this project ↗' : 'Parler de ce projet ↗'}</a>
          </div>
        </div>
      )}
    </>
  );
}
