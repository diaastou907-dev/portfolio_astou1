# Architecture technique

## Vue d'ensemble

```text
Visiteur -> Next.js App Router -> page publique -> Supabase (lecture RLS)
Admin -> /admin -> Supabase Auth -> Server Actions -> PostgreSQL + Storage
```

## Modules

- `app/page.tsx` : page d'accueil et sections portfolio.
- `components/ProjectGallery.tsx` : filtres et cartes de projets.
- `components/ProjectModal.tsx` : détail accessible d'un projet.
- `app/admin/page.tsx` : espace d'administration protégé côté serveur.
- `app/admin/actions.ts` : mutations CRUD authentifiées.
- `lib/projects.ts` : types et lecture des projets.
- `lib/supabase.ts` : clients Supabase navigateur/serveur.
- `supabase/schema.sql` : schéma, données initiales et RLS.

## Sécurité

- RLS autorise la lecture des projets publiés.
- L'administration s'appuie sur Supabase Auth.
- Les mutations ne sont possibles qu'avec une session utilisateur.
- La clé service role reste uniquement côté serveur et n'est pas nécessaire pour le CRUD standard.

## Flux de données

1. La page serveur charge les projets publiés.
2. La galerie filtre localement par catégorie.
3. L'admin crée, modifie, publie ou supprime un projet via Server Actions.
4. Après mutation, `revalidatePath('/')` actualise la galerie publique.
