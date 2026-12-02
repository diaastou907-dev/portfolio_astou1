# Portfolio Astou Dia

Portfolio Next.js + TypeScript + Tailwind CSS avec galerie Supabase et espace admin.

## Installation

Node.js 20+ est requis.

```bash
npm install
copy .env.example .env.local
npm run dev
```

Renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans `.env.local`.

## Supabase

1. Exécuter [`supabase/schema.sql`](./supabase/schema.sql) dans le SQL Editor.
2. Créer un utilisateur dans Supabase Auth.
3. Copier son UUID dans `public.admin_users`.
4. Se connecter sur `/admin`.

Les images de démonstration utilisent `public/media`. Pour la production, les fichiers peuvent être migrés vers Supabase Storage puis référencés par URL publique.

## Vérifications

```bash
npm run lint
npm run typecheck
npm run build

# Contrôle complet
npm run check
```

## Vercel

Importer le dépôt, ajouter les deux variables d'environnement Supabase et déployer avec la commande de build standard `next build`.
