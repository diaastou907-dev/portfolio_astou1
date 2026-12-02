# Règles projet — Portfolio Astou Dia

> Manuel d’exécution pour conserver un code cohérent, sécurisé et déployable.

## 1. Objectif du produit

Le projet est un portfolio professionnel orienté conversion. Il doit présenter le parcours, les expertises et les réalisations d’Astou Dia, permettre à un visiteur de prendre contact et donner à l’administratrice un moyen simple de maintenir les contenus.

Les priorités sont, dans cet ordre :

1. compréhension immédiate de la proposition de valeur ;
2. qualité de présentation des projets ;
3. accessibilité et performance ;
4. administration fiable des contenus ;
5. déploiement simple et reproductible.

## 2. Stack de référence

- Next.js App Router et React.
- TypeScript en mode `strict`.
- Tailwind CSS pour les utilitaires et les tokens visuels.
- Supabase PostgreSQL pour les contenus.
- Supabase Auth pour l’accès administrateur.
- Supabase Storage pour les médias de production.
- Vercel pour le déploiement.

Les dépendances doivent rester limitées à ce qui apporte une valeur claire. Toute nouvelle dépendance doit être justifiée dans une pull request ou dans le journal de décision technique.

## 3. Structure des fichiers

```text
app/
  layout.tsx             layout global et métadonnées
  page.tsx               page publique
  globals.css            styles globaux et tokens
  admin/                 route et actions d’administration
components/              composants UI réutilisables
lib/                     types, clients et fonctions d’accès aux données
public/media/            médias locaux non sensibles
supabase/                schémas et migrations SQL
ARCHITECTURE.md          décisions et flux techniques
REGLES_DESIGN.md         règles visuelles
REGLES_PROJET.md         règles de développement
```

### Règles d’organisation

- Les routes restent dans `app/`.
- Les composants réutilisables restent dans `components/`.
- Les accès à Supabase ne sont pas écrits directement dans les composants de présentation.
- Les types métier sont centralisés dans `lib/`.
- Un fichier ne doit pas devenir un fourre-tout : extraire dès qu’une responsabilité devient indépendante.
- Les assets locaux sont servis depuis `public/` ; ils ne sont jamais importés depuis un chemin temporaire de l’ordinateur.

## 4. Conventions de code

- Composants React en PascalCase : `ProjectGallery.tsx`.
- Fonctions, variables et hooks en camelCase.
- Types et interfaces en PascalCase.
- Constantes globales en `SCREAMING_SNAKE_CASE` seulement si elles sont réellement constantes.
- Utiliser `async/await` plutôt que des chaînes de `.then()` imbriquées.
- Éviter `any`; préférer un type explicite ou `unknown` avec validation.
- Les retours de fonctions asynchrones et les erreurs sont typés.
- Les commentaires expliquent une décision, pas une syntaxe évidente.
- Les chaînes visibles par l’utilisateur doivent être en français cohérent et relues.

## 5. Architecture Next.js

- Les Server Components sont utilisés par défaut.
- Ajouter `'use client'` uniquement lorsqu’un état, un événement navigateur ou une API client est nécessaire.
- Les données publiques sont chargées côté serveur lorsque cela améliore le SEO et le rendu initial.
- Les interactions de galerie et les modales peuvent être des Client Components isolés.
- Les mutations admin passent par Server Actions ou route handlers protégés.
- Les métadonnées SEO sont définies dans le layout ou les pages correspondantes.
- Toute route doit avoir un état de chargement et un état d’erreur adapté si son contenu dépend d’un service externe.

## 6. Données et Supabase

### Modèle projet

La table `projects` conserve au minimum :

- `id` UUID ;
- `slug` unique ;
- `title` ;
- `description` ;
- `category` contrôlée ;
- `label` ;
- `image_url` et `alt_text` ;
- `year` ;
- `tools` ;
- `featured`, `published` et `sort_order` ;
- `created_at`, `updated_at`.

### Règles de données

- Les projets publics sont filtrés par `published = true`.
- L’ordre public dépend de `sort_order`, jamais de l’ordre d’insertion.
- Les slugs sont stables et ne changent pas sans raison SEO.
- Toute évolution de schéma est une migration SQL versionnée et relue.
- Les entrées administratives sont validées avant insertion.
- Une erreur Supabase ne doit pas produire une page blanche : afficher un état de repli ou une erreur utile.

## 7. Sécurité

- Ne jamais committer `.env.local` ou une clé `service_role`.
- Seules les variables `NEXT_PUBLIC_*` peuvent être lues côté navigateur.
- La clé `service_role`, si elle est un jour nécessaire, reste strictement côté serveur.
- La lecture publique est limitée aux projets publiés via RLS.
- Les mutations sont réservées aux utilisateurs présents dans `admin_users`.
- Les Server Actions vérifient la session et les droits avant toute mutation.
- Les actions de suppression doivent être confirmées par l’utilisateur.
- Les contenus envoyés par un formulaire sont nettoyés et validés côté serveur.
- Les URLs d’images et les champs texte ne doivent pas être injectés sans échappement dans du HTML brut.

## 8. Authentification admin

1. Créer l’utilisateur dans Supabase Auth.
2. Ajouter son UUID dans `public.admin_users`.
3. Configurer les URL de redirection locales et Vercel.
4. Vérifier l’accès à `/admin` avec une session valide.
5. Vérifier qu’un utilisateur authentifié mais absent de `admin_users` est refusé.
6. Vérifier la déconnexion et l’expiration de session.

Les erreurs de connexion ne doivent pas révéler si une adresse email existe dans la base.

## 9. Gestion des médias

- Les assets de démonstration restent dans `public/media`.
- Les assets de production sont transférés dans Supabase Storage.
- Les noms de fichiers sont stables, lisibles et sans espaces.
- Chaque image possède un texte alternatif éditable.
- Les uploads contrôlent type MIME, taille maximale et extension.
- Les images sont optimisées avant publication.
- Une suppression média doit vérifier qu’aucun projet publié ne le référence.

## 10. Qualité et tests

Commandes attendues avant livraison :

```bash
npm run lint
npm run typecheck
npm run build
```

Scénarios manuels minimum :

- chargement de la page sans variables Supabase ;
- chargement avec Supabase configuré ;
- filtres de galerie ;
- ouverture et fermeture de la modal ;
- navigation clavier ;
- affichage mobile à 375 px ;
- connexion admin valide ;
- utilisateur non autorisé ;
- création, modification, publication et suppression d’un projet ;
- erreur réseau Supabase ;
- déploiement de production.

## 11. Git et changements

- Un commit représente une intention claire.
- Les messages suivent le format `type: description`, par exemple `feat: add project gallery`.
- Types usuels : `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
- Ne pas mélanger refonte visuelle, migration de données et correction fonctionnelle dans un même changement sans justification.
- Toute migration SQL est relue avant exécution.
- Les fichiers générés (`.next`, `node_modules`, logs) restent ignorés.

## 12. Performance et SEO

- Utiliser les images optimisées et le lazy loading lorsque pertinent.
- Éviter les scripts tiers inutiles.
- Préserver le rendu serveur du contenu principal.
- Définir `title`, `description`, URL canonique et image de partage avant publication.
- Vérifier les liens, les téléchargements et les liens externes.
- Contrôler les tailles de bundle et les erreurs console en production.

## 13. Déploiement Vercel

1. Importer le dépôt dans Vercel.
2. Ajouter `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Exécuter les migrations SQL dans Supabase.
4. Configurer les URL Auth du domaine Vercel.
5. Lancer le build de prévisualisation.
6. Vérifier la page publique, `/admin`, Auth et les mutations.
7. Promouvoir en production uniquement après validation mobile et desktop.

## 14. Definition of Done

Une fonctionnalité est terminée lorsque :

- elle respecte [REGLES_DESIGN.md](./REGLES_DESIGN.md) ;
- elle est responsive et accessible au clavier ;
- ses données sont validées et protégées par RLS si nécessaire ;
- les états loading, empty et error existent ;
- lint, typecheck et build passent ;
- aucune clé ou donnée sensible n’est committée ;
- le comportement est vérifié sur la page publique et, si concerné, dans l’admin.
