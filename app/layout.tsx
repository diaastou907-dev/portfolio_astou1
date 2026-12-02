import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Astou Dia — Référente digitale', description: 'Portfolio professionnel d’Astou Dia, stratégie et communication digitale.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
