'use client';

import { useEffect } from 'react';

export function AdminFormPendingGuard() {
  useEffect(() => {
    if (!window.location.pathname.startsWith('/admin')) return;

    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.className = 'sr-only';
    document.body.appendChild(liveRegion);

    const handleSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.dataset.pending === 'true') return;

      const submitter = event.submitter instanceof HTMLButtonElement
        ? event.submitter
        : form.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (!submitter) return;

      form.dataset.pending = 'true';
      submitter.disabled = true;
      submitter.setAttribute('aria-busy', 'true');
      submitter.dataset.originalLabel = submitter.textContent ?? '';
      submitter.textContent = submitter.textContent?.trim() === 'Supprimer' ? 'Suppression…' : 'Enregistrement…';
      liveRegion.textContent = submitter.textContent;
    };

    document.addEventListener('submit', handleSubmit, true);
    return () => {
      document.removeEventListener('submit', handleSubmit, true);
      liveRegion.remove();
    };
  }, []);

  return null;
}
