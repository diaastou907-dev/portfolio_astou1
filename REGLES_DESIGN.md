# Règles de design — Portfolio Astou Dia

> Document de référence pour concevoir, développer et valider toutes les interfaces du portfolio.

## 1. Vision de marque

Le portfolio positionne Astou Dia comme une référente digitale capable de relier stratégie, création et communication avec méthode.

### Principes directeurs

1. **Clarté avant décoration** : chaque écran possède un message principal identifiable en quelques secondes.
2. **Chaleur maîtrisée** : la personnalité passe par le ton, les images et les accents graphiques, jamais par une surcharge visuelle.
3. **Preuve par le projet** : les réalisations, résultats et compétences sont plus importantes que les effets de présentation.
4. **Éditorial et contemporain** : grands titres, rythme de lecture, marges généreuses et grilles asymétriques.
5. **Accessible par défaut** : contraste, clavier, lecture mobile et textes alternatifs sont des exigences de base.

## 2. Direction artistique

- Univers : portfolio éditorial premium, contemporain et humain.
- Référence culturelle : ancrage à Dakar et en Afrique de l’Ouest, traité avec authenticité et sans clichés décoratifs.
- Ton rédactionnel : précis, direct, positif, curieux et professionnel.
- Composition : espace blanc généreux, blocs asymétriques, séparateurs fins, détails graphiques ponctuels.
- Image : portraits naturels, visuels de projets lisibles, cadrages assumés, aucune image purement décorative sans rôle.
- Motion : transitions courtes, fluides et fonctionnelles ; aucune animation ne doit ralentir l’accès au contenu.

## 3. Système de couleurs

| Token | Valeur | Rôle |
| --- | --- | --- |
| `ink` | `#111111` | Texte principal, navigation, boutons primaires |
| `paper` | `#FFFFFF` | Fond principal, cartes |
| `soft` | `#F5F5F2` | Sections secondaires, champs, surfaces neutres |
| `muted` | `#707070` | Texte secondaire et métadonnées |
| `gold` | `#F5C542` | Accent, focus, badges, appels visuels |
| `line` | `#DEDED9` | Bordures, séparateurs, contours |
| `danger` | `#B42318` | Erreurs et actions destructives uniquement |
| `success` | `#16794C` | Confirmation et état validé |

### Règles d’utilisation

- `gold` est un accent : il ne doit pas devenir la couleur dominante d’une page.
- Le texte courant utilise `ink` ou `muted`, jamais `gold` seul sur fond blanc.
- Les contrastes doivent atteindre WCAG AA : 4.5:1 pour le texte normal et 3:1 pour les grands textes et composants.
- Les états ne reposent jamais uniquement sur la couleur : ajouter texte, icône, bordure ou changement de forme.
- Les interfaces sombres utilisent `ink` comme surface principale et `paper` pour le texte.

## 4. Typographie

- Titres : **Space Grotesk**, poids 500 à 700, tracking serré.
- Texte courant : **DM Sans**, poids 400 à 600.
- Eyebrows : DM Sans, 12–13 px, capitales, tracking `0.16em`.
- Corps principal : 16–18 px, interligne `1.55`.
- Métadonnées : 12–14 px, couleur `muted`.
- Titres fluides : utiliser `clamp()` plutôt que des tailles figées.

### Hiérarchie recommandée

| Niveau | Desktop | Mobile | Usage |
| --- | --- | --- | --- |
| Display | `clamp(3.5rem, 8vw, 7.5rem)` | 3.6rem max | Hero uniquement |
| H1/H2 | 64–80 px | 42–56 px | Titres de section |
| H3 | 22–28 px | 20–24 px | Cartes et sous-sections |
| Body large | 20–24 px | 18–20 px | Introduction et manifeste |
| Body | 16–18 px | 16 px | Lecture courante |
| Meta | 12–14 px | 12–13 px | Dates, catégories, labels |

## 5. Grille, espacements et formes

- Container maximal : 1180 px.
- Marges latérales : 24 px desktop, 16 px mobile.
- Grille desktop : 12 colonnes ; grille projet autorisant les cartes 5/6/7 colonnes.
- Espacement de section : 96–120 px desktop, 72 px mobile.
- Échelle de spacing : 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Rayons : 18–24 px pour les cartes, 999 px pour les pilules.
- Bordures : 1 px `line`, jamais de bordure noire épaisse par défaut.
- Ombres : discrètes, réservées au hover, aux modales et aux surfaces flottantes.

## 6. Composants

### Navigation

- Header fixe avec fond translucide et flou léger.
- Navigation desktop visible à partir de 850 px.
- Navigation mobile avec bouton explicite, focus visible et fermeture au changement de route.
- Le lien de section active peut être souligné, mais ne doit pas être le seul indicateur.

### Boutons et liens

- Primaire : fond `ink`, texte `paper`.
- Secondaire : fond `paper`, bordure `line`.
- Accent : fond `gold`, texte `ink`.
- Hauteur cible : 44 px minimum.
- Les liens externes affichent `↗` ; les téléchargements affichent `↓`.
- États obligatoires : default, hover, focus-visible, active, disabled, loading.

### Carte projet

Chaque carte comprend, dans cet ordre : visuel, badge de catégorie, index éventuel, titre, résumé, catégorie/année et action.

- Le visuel est toujours accompagné d’un `alt` descriptif.
- Le titre doit rester compréhensible sans le badge.
- L’action doit être un vrai bouton ou lien, jamais une zone non sémantique.
- Le hover peut agrandir légèrement l’image, mais le contenu reste accessible au clavier et au tactile.

### Modal projet

- `role="dialog"` et `aria-modal="true"`.
- Titre relié par `aria-labelledby`.
- Fermeture par bouton, clic extérieur et touche Escape.
- Le focus doit être visible et revenir au déclencheur après fermeture.
- Le scroll de la page arrière doit être bloqué pendant l’ouverture.

### Formulaires

- Chaque champ possède un label visible et un nom stable.
- Les erreurs sont placées près du champ et annoncées aux technologies d’assistance.
- Les boutons indiquent leur état de chargement.
- Les champs ne doivent pas dépendre uniquement d’un placeholder.
- Les données sont validées côté client et côté serveur.

## 7. Responsive

- Breakpoints principaux : 480 px, 850 px, 1100 px.
- Mobile first : le contenu reste lisible sans zoom horizontal.
- Les grilles passent en une colonne sous 850 px.
- Les boutons peuvent passer en pleine largeur sous 480 px.
- Les images et médias ne doivent jamais provoquer de débordement horizontal.
- Vérifier au minimum 375 px, 768 px, 1024 px et 1440 px.

## 8. Images et médias

- Formats privilégiés : WebP/AVIF pour les photos, PNG pour les logos avec transparence.
- Les visuels lourds sont compressés avant publication.
- Les images de production sont servies depuis `public/media` ou Supabase Storage.
- Les affiches verticales et logos utilisent `object-fit: contain`.
- Les photographies et scènes utilisent `object-fit: cover`.
- Un visuel temporaire porte un label explicite jusqu’à son remplacement.
- Ne jamais publier une image sans vérifier son cadrage mobile.

## 9. Motion et interaction

- Durée standard : 180–300 ms.
- Easing : `cubic-bezier(.22,.61,.36,1)` pour les entrées douces.
- Utiliser la motion pour indiquer une relation ou un changement d’état.
- Éviter les animations permanentes dans les zones de lecture.
- Respecter `prefers-reduced-motion: reduce` en désactivant les translations et boucles non essentielles.

## 10. Accessibilité

- HTML sémantique : `header`, `nav`, `main`, `section`, `article`, `footer`.
- Un seul H1 par page.
- Hiérarchie des titres sans saut arbitraire.
- Navigation clavier complète et ordre de focus logique.
- Focus visible sur tous les éléments interactifs.
- Texte alternatif utile ; `alt=""` uniquement pour les images décoratives.
- Les états de chargement, succès et erreur sont annoncés.
- Contraste et taille de cible vérifiés avant livraison.

## 11. Admin et contenus

- L’espace admin reprend les mêmes tokens et la même hiérarchie que le site public.
- Les actions destructives utilisent une confirmation explicite.
- Les contenus non publiés sont distingués visuellement des contenus publics.
- Les médias affichent leur poids, dimensions et texte alternatif lors de l’édition.
- Aucun secret Supabase ne doit apparaître dans le navigateur ou dans Git.

## 12. Checklist de validation

- [ ] Le message principal est compréhensible en moins de 5 secondes.
- [ ] Le site fonctionne à 375 px sans scroll horizontal.
- [ ] Tous les boutons ont un état focus-visible.
- [ ] Les filtres de galerie fonctionnent au clavier.
- [ ] La modal est utilisable sans souris.
- [ ] Les images ont un `alt` adapté.
- [ ] Les couleurs respectent le contraste AA.
- [ ] `prefers-reduced-motion` est respecté.
- [ ] Aucun placeholder ou contenu temporaire n’est visible par erreur en production.
- [ ] Les pages publiques et admin sont cohérentes avec les tokens du présent document.
