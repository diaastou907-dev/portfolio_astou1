'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export type ContactState = { ok: boolean; message: string };

export async function submitMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get('sender_name') ?? '').trim();
  const email = String(formData.get('sender_email') ?? '').trim().toLowerCase();
  const message = String(formData.get('message') ?? '').trim();
  if (name.length < 2 || name.length > 120) return { ok: false, message: 'Votre nom doit contenir entre 2 et 120 caractères.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, message: 'Veuillez saisir une adresse email valide.' };
  if (message.length < 10 || message.length > 5000) return { ok: false, message: 'Votre message doit contenir entre 10 et 5000 caractères.' };
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from('messages').insert({ name, email, sender_name: name, sender_email: email, message });
  if (error) {
    console.error('[contact] Message insert failed', { code: error.code, message: error.message, details: error.details, hint: error.hint });
    return { ok: false, message: 'Votre message n’a pas pu être envoyé. Réessayez plus tard.' };
  }
  revalidatePath('/');
  return { ok: true, message: 'Votre message a bien été envoyé.' };
}
