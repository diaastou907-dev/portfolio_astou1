'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { submitMessage, type ContactState } from '@/app/contact-actions';

const initialState: ContactState = { ok: false, message: '' };

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button type="submit" className="button button-gold w-full" disabled={pending}>{pending ? 'Envoi en cours…' : 'Envoyer le message ↗'}</button>;
}

export function ContactForm() {
  const [state, action] = useFormState(submitMessage, initialState);
  return <form action={action} className="rounded-[22px] bg-[#1c1c1c] p-8">
    <label className="mb-5 block text-sm text-gray-400">Votre nom<input name="sender_name" required minLength={2} maxLength={120} className="mt-2 w-full border-0 border-b border-gray-700 bg-transparent py-3 outline-none" placeholder="Prénom Nom" /></label>
    <label className="mb-5 block text-sm text-gray-400">Votre email<input name="sender_email" required type="email" className="mt-2 w-full border-0 border-b border-gray-700 bg-transparent py-3 outline-none" placeholder="vous@exemple.com" /></label>
    <label className="mb-5 block text-sm text-gray-400">Votre message<textarea name="message" required minLength={10} maxLength={5000} className="mt-2 min-h-24 w-full border-0 border-b border-gray-700 bg-transparent py-3 outline-none" placeholder="Dites-moi quelques mots sur votre projet…" /></label>
    {state.message && <p className={`mb-5 text-sm ${state.ok ? 'text-green-300' : 'text-red-300'}`} role="status">{state.message}</p>}
    <SubmitButton />
  </form>;
}
