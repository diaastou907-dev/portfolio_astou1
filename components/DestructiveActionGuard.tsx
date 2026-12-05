'use client';

import { useEffect } from 'react';

export function DestructiveActionGuard() {
  useEffect(() => {
    const handleSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.dataset.confirmed === 'true') {
        if (form instanceof HTMLFormElement) delete form.dataset.confirmed;
        return;
      }

      const isDestructive = form.hasAttribute('data-destructive-action')
        || Array.from(form.elements).some((element) => element instanceof HTMLButtonElement && element.textContent?.trim() === 'Supprimer');
      if (!isDestructive) return;

      event.preventDefault();
      if (window.confirm('Confirmer la suppression de cet élément ?')) {
        form.dataset.confirmed = 'true';
        form.requestSubmit(event.submitter instanceof HTMLButtonElement ? event.submitter : undefined);
      }
    };

    document.addEventListener('submit', handleSubmit, true);
    return () => document.removeEventListener('submit', handleSubmit, true);
  }, []);

  return null;
}
