'use client';

import { useState } from 'react';

const links = [
  ['#about', 'À propos'],
  ['#skills', 'Compétences'],
  ['#projects', 'Projets'],
  ['#experience', 'Parcours'],
  ['#contact', 'Contact']
] as const;

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  return <div className="md:hidden"><button type="button" className="mobile-menu-button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOpen((value) => !value)}><span aria-hidden="true">{open ? '×' : '☰'}</span></button>{open && <nav id="mobile-navigation" aria-label="Navigation mobile" className="mobile-navigation"><div className="grid gap-4">{links.map(([href, label]) => <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>)}</div></nav>}</div>;
}
